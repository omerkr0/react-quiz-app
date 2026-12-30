import quizData, { categories, difficulties } from "../data/QuizData.js";

export const STORAGE_KEY = "devquiz:v1";
export const QUESTION_TIME = 30_000;
const questionById = new Map(quizData.map((q) => [q.id, q]));
const categoryIds = new Set(["all", ...categories.map((c) => c.id)]);
const difficultyIds = new Set(difficulties.map((d) => d.id));
const modes = new Set(["practice", "timed"]);
export const getQuestion = (id) => questionById.get(id);
export const initialState = () => ({ session: null, history: [] });

export function matchingQuestions(category, difficulty) {
  return quizData.filter((q) => (category === "all" || q.category === category) && (difficulty === "all" || q.difficulty === difficulty));
}

export function shuffle(values, random = Math.random) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function createSession(config, now, id, random = Math.random) {
  const category = categoryIds.has(config.category) ? config.category : "all";
  const difficulty = difficultyIds.has(config.difficulty) ? config.difficulty : "all";
  const mode = modes.has(config.mode) ? config.mode : "practice";
  const matching = matchingQuestions(category, difficulty);
  const selected = Array.isArray(config.questionIds)
    ? [...new Set(config.questionIds)].map(getQuestion).filter(Boolean)
    : shuffle(matching, random).slice(0, Math.max(1, Number.isInteger(config.count) ? config.count : 5));
  if (!selected.length) return null;
  return {
    id, category, difficulty, mode,
    questions: selected.map((q) => ({ id: q.id, optionIds: shuffle(q.options.map((o) => o.id), random) })),
    index: 0, answers: [], phase: "question", startedAt: now, questionStartedAt: now, finishedAt: null,
    deadline: mode === "timed" ? now + QUESTION_TIME : null,
  };
}

export function currentQuestion(session) {
  const entry = session?.questions[session.index];
  if (!entry) return null;
  const question = getQuestion(entry.id);
  return { ...question, options: entry.optionIds.map((id) => question.options.find((o) => o.id === id)) };
}

export function summary(session) {
  const result = { correct: 0, incorrect: 0, skipped: 0, total: session.questions.length, percent: 0, byCategory: {} };
  session.questions.forEach(({ id }, index) => {
    const question = getQuestion(id);
    const category = result.byCategory[question.category] ??= { correct: 0, total: 0 };
    category.total++;
    const answer = session.answers[index];
    if (!answer || answer.optionId === null) result.skipped++;
    else if (question.options.some((option) => option.id === answer.optionId && option.isCorrect)) {
      result.correct++;
      category.correct++;
    } else result.incorrect++;
  });
  result.percent = Math.round(result.correct * 100 / result.total);
  return result;
}

export function missedQuestionIds(session) {
  return session.questions.filter(({ id }, index) => {
    const answer = session.answers[index];
    return !getQuestion(id).options.some((option) => option.isCorrect && answer?.optionId === option.id);
  }).map((q) => q.id);
}

export function quizReducer(state, action) {
  const session = state.session;
  switch (action.type) {
    case "START": {
      const next = createSession(action.config, action.now, action.id, action.random);
      return next ? { ...state, session: next } : state;
    }
    case "ANSWER": {
      if (!session || session.phase !== "question" || action.index !== session.index || action.sessionId !== session.id) return state;
      const expired = session.deadline !== null && action.now >= session.deadline;
      if (!expired && action.optionId !== null && !currentQuestion(session).options.some((o) => o.id === action.optionId)) return state;
      const optionId = expired ? null : action.optionId;
      return { ...state, session: { ...session, phase: "feedback", deadline: null, answers: [...session.answers, { optionId, elapsed: Math.max(0, action.now - session.questionStartedAt), answeredAt: action.now, expired }] } };
    }
    case "NEXT": {
      if (!session || session.phase !== "feedback" || action.index !== session.index || action.sessionId !== session.id) return state;
      if (session.index + 1 < session.questions.length) {
        return { ...state, session: { ...session, index: session.index + 1, phase: "question", questionStartedAt: action.now, deadline: session.mode === "timed" ? action.now + QUESTION_TIME : null } };
      }
      const finished = { ...session, phase: "complete", finishedAt: action.now, deadline: null };
      return { session: finished, history: [finished, ...state.history.filter((entry) => entry.id !== finished.id)].slice(0, 50) };
    }
    case "CLEAR_HISTORY":
      return { ...state, history: [] };
    default:
      return state;
  }
}

const timestamp = (value) => typeof value === "number" && Number.isFinite(value) && value >= 0;
export function validSession(value) {
  if (!value || typeof value.id !== "string" || !categoryIds.has(value.category) || !difficultyIds.has(value.difficulty) || !modes.has(value.mode)) return false;
  const { questions, answers, index, phase } = value;
  if (!Array.isArray(questions) || questions.length < 1 || questions.length > quizData.length || new Set(questions.map((q) => q?.id)).size !== questions.length) return false;
  if (!questions.every((entry) => {
    const q = getQuestion(entry?.id);
    return q && Array.isArray(entry.optionIds) && entry.optionIds.length === q.options.length &&
      new Set(entry.optionIds).size === q.options.length && entry.optionIds.every((id) => q.options.some((o) => o.id === id));
  })) return false;
  if (!Number.isInteger(index) || index < 0 || index >= questions.length || !["question", "feedback", "complete"].includes(phase)) return false;
  if (phase === "complete" && index !== questions.length - 1) return false;
  if (!Array.isArray(answers) || answers.length !== (phase === "question" ? index : index + 1)) return false;
  if (!answers.every((answer, i) => answer && (answer.optionId === null || getQuestion(questions[i].id).options.some((o) => o.id === answer.optionId)) && timestamp(answer.elapsed) && timestamp(answer.answeredAt) && typeof answer.expired === "boolean")) return false;
  if (!timestamp(value.startedAt) || !timestamp(value.questionStartedAt) || value.questionStartedAt < value.startedAt) return false;
  if (phase === "complete" ? !timestamp(value.finishedAt) || value.finishedAt < value.startedAt : value.finishedAt !== null) return false;
  if (phase === "question" && value.mode === "timed" ? !timestamp(value.deadline) : value.deadline !== null) return false;
  return true;
}

export function loadState(storage) {
  try {
    const data = JSON.parse(storage.getItem(STORAGE_KEY) ?? "null");
    if (!data) return initialState();
    const session = validSession(data.session) ? data.session : null;
    const seen = new Set();
    const history = Array.isArray(data.history) ? data.history.filter((item) => {
      if (!validSession(item) || item.phase !== "complete" || seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    }).slice(0, 50) : [];
    return { session, history };
  } catch {
    return initialState();
  }
}

export function saveState(storage, state) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
