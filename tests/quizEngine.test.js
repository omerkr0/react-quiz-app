import { test } from "node:test";
import assert from "node:assert/strict";
import quizData from "../src/data/QuizData.js";
import { createSession, currentQuestion, initialState, loadState, matchingQuestions, missedQuestionIds, QUESTION_TIME, quizReducer, saveState, STORAGE_KEY, summary, validSession } from "../src/lib/quizEngine.js";
const config = { category: "react", difficulty: "beginner", count: 10, mode: "practice" };
const start = (mode = "practice", extra = {}) => quizReducer(initialState(), { type: "START", config: { ...config, mode, ...extra }, now: 1000, id: "test-session", random: () => 0.5 });
const dispatch = (state, type, extra = {}) => quizReducer(state, { type, sessionId: state.session.id, index: state.session.index, now: 2000, ...extra });
const answerCorrectly = (state) => dispatch(state, "ANSWER", { optionId: currentQuestion(state.session).options.find((option) => option.isCorrect).id });

test("question bank has unique stable IDs, exactly one answer and an explanation", () => {
  assert.equal(quizData.length, 32);
  assert.equal(new Set(quizData.map((q) => q.id)).size, quizData.length);
  for (const q of quizData) {
    assert.equal(q.options.filter((o) => o.isCorrect).length, 1);
    assert.equal(new Set(q.options.map((o) => o.id)).size, q.options.length);
    assert.ok(q.explanation.length > 20);
  }
});
test("filtering and count cap do not duplicate or mutate bank questions", () => {
  assert.equal(matchingQuestions("react", "beginner").length, 4);
  const session = createSession(config, 0, "id", () => 0.5);
  assert.equal(session.questions.length, 4);
  assert.equal(new Set(session.questions.map((q) => q.id)).size, 4);
  assert.ok(session.questions.every((q) => q.id.startsWith("react")));
  assert.ok(validSession(session));
});
test("double-clicked answer and stale NEXT are rejected", () => {
  const original = start();
  const answered = answerCorrectly(original);
  assert.equal(answered.session.phase, "feedback");
  assert.strictEqual(answerCorrectly(answered), answered);
  const next = dispatch(answered, "NEXT");
  assert.equal(next.session.index, 1);
  assert.strictEqual(dispatch(next, "NEXT"), next);
  assert.strictEqual(dispatch(next, "ANSWER", { index: 0, optionId: 1 }), next);
});
test("timeout uses absolute deadline and stale timer can't skip another question", () => {
  const state = start("timed");
  assert.equal(state.session.deadline, 1000 + QUESTION_TIME);
  const expired = dispatch(state, "ANSWER", { optionId: 1, now: 31_000 });
  assert.equal(expired.session.answers[0].optionId, null);
  assert.equal(expired.session.answers[0].expired, true);
  const next = dispatch(expired, "NEXT", { now: 40_000 });
  assert.equal(next.session.deadline, 70_000);
  assert.strictEqual(dispatch(next, "ANSWER", { index: 0, optionId: null, now: 45_000 }), next);
});
test("result counts correct, wrong and skipped and history is written once", () => {
  let state = start("practice", { count: 3 });
  state = answerCorrectly(state);
  state = dispatch(state, "NEXT");
  state = dispatch(state, "ANSWER", { optionId: currentQuestion(state.session).options.find((o) => !o.isCorrect).id });
  state = dispatch(state, "NEXT");
  state = dispatch(state, "ANSWER", { optionId: null });
  state = dispatch(state, "NEXT");
  assert.equal(state.session.phase, "complete");
  assert.equal(state.history.length, 1);
  assert.deepEqual(summary(state.session), { correct: 1, incorrect: 1, skipped: 1, total: 3, percent: 33, byCategory: { react: { correct: 1, total: 3 } } });
  assert.equal(missedQuestionIds(state.session).length, 2);
  assert.strictEqual(dispatch(state, "NEXT"), state);
  assert.ok(validSession(state.session));
});
test("targeted practice includes exactly distinct valid missed IDs", () => {
  const session = createSession({ ...config, questionIds: ["js-02", "api-03", "js-02", "invalid"] }, 0, "demo", () => 0.5);
  assert.deepEqual(session.questions.map((q) => q.id), ["js-02", "api-03"]);
  assert.equal(createSession({ ...config, questionIds: ["invalid"] }, 0, "demo"), null);
});
test("storage round trip preserves active shuffled session, invalid snapshots fail safely", () => {
  let backing;
  const storage = { getItem: () => backing, setItem: (key, value) => { assert.equal(key, STORAGE_KEY); backing = value; } };
  const state = answerCorrectly(start("timed"));
  assert.ok(saveState(storage, state));
  assert.deepEqual(loadState(storage), state);
  const corrupt = structuredClone(state);
  corrupt.session.questions[0].optionIds[0] = -100;
  backing = JSON.stringify(corrupt);
  assert.deepEqual(loadState(storage), initialState());
  backing = "not json";
  assert.deepEqual(loadState(storage), initialState());
  assert.equal(saveState({ setItem: () => { throw new Error("denied"); } }, state), false);
});
