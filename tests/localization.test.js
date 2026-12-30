import { test } from "node:test";
import assert from "node:assert/strict";
import quizData from "../src/data/QuizData.js";
import englishQuestions from "../src/data/QuizData.en.js";
import { categoryDescription, categoryLabel, difficultyLabel, LANGUAGE_KEY, loadLanguage, modeLabel, percentLabel, saveLanguage, t, translationKeys } from "../src/lib/i18n.js";
import { createSession, currentQuestion, getQuestion, initialState, learningOverview, loadState, quizReducer, saveState, STORAGE_KEY, summary } from "../src/lib/quizEngine.js";

test("all interface keys and interpolation are available in both languages", () => {
  assert.deepEqual([...translationKeys.tr].sort(), [...translationKeys.en].sort());
  for (const lang of ["tr", "en"]) {
    for (const key of translationKeys.tr) assert.ok(t(lang, key).trim().length);
    for (const id of ["all", "web", "javascript", "react", "backend"]) {
      assert.ok(categoryLabel(lang, id));
      assert.ok(categoryDescription(lang, id));
    }
    for (const id of ["all", "beginner", "intermediate"]) assert.ok(difficultyLabel(lang, id));
    assert.ok(modeLabel(lang, "timed"));
    assert.equal(t(lang, "available", {count: 4}).includes("4"), true);
    assert.equal(percentLabel(lang, 75).includes("75"), true);
  }
});

test("every canonical question is fully translated with identical answer and option identities", () => {
  assert.deepEqual(Object.keys(englishQuestions).sort(), quizData.map((q) => q.id).sort());
  for (const canonical of quizData) {
    const translated = getQuestion(canonical.id, "en");
    assert.equal(translated.id, canonical.id);
    assert.equal(translated.category, canonical.category);
    assert.equal(translated.difficulty, canonical.difficulty);
    assert.notEqual(translated.text, canonical.text);
    assert.ok(translated.explanation.length > 20);
    assert.notEqual(translated.explanation, canonical.explanation);
    assert.equal(translated.options.length, canonical.options.length);
    assert.deepEqual(translated.options.map(({id, isCorrect}) => ({id, isCorrect})),
      canonical.options.map(({id, isCorrect}) => ({id, isCorrect})));
    assert.ok(translated.options.every(option => typeof option.text === "string" && option.text.trim()));
  }
});

test("language switching is view-only and preserves shuffled question identity, score, deadline and storage", () => {
  const session = createSession({ category: "web", difficulty: "all", mode: "timed", count: 5 }, 1000, "language-session", () => 0.5);
  const state = { ...initialState(), session };
  const previous = structuredClone(state);
  const tr = currentQuestion(session, "tr");
  const en = currentQuestion(session, "en");
  assert.notEqual(tr.text, en.text);
  assert.deepEqual(tr.options.map(o => o.id), en.options.map(o => o.id));
  assert.deepEqual(state, previous);
  const next = quizReducer(state, {type:"ANSWER", index:0, sessionId:session.id, optionId:en.options.find(o => o.isCorrect).id, now:2000});
  assert.equal(summary(next.session).correct, 1);
  const backing = new Map();
  const storage = { getItem: key => backing.get(key), setItem: (key,value) => backing.set(key,value) };
  assert.equal(loadLanguage(storage), "tr");
  assert.ok(saveState(storage, next));
  const saved = backing.get(STORAGE_KEY);
  assert.ok(saveLanguage(storage, "en"));
  assert.equal(loadLanguage(storage), "en");
  assert.equal(backing.get(STORAGE_KEY), saved);
  assert.deepEqual(loadState(storage), next);
  backing.set(LANGUAGE_KEY, "unsupported");
  assert.equal(loadLanguage(storage), "tr");
  assert.equal(saveLanguage(storage, "unsupported"), false);
  assert.equal(saveLanguage(null, "en"), false);
});

test("learning map uses latest unique question results, not repeated attempts as fake mastery", () => {
  const attempt = (id, time, answerId) => {
    let state = quizReducer(initialState(), {type:"START", id, now:time,
      config:{category:"react", difficulty:"all", mode:"practice", questionIds:["react-01"]}});
    state = quizReducer(state, {type:"ANSWER", sessionId:id, index:0, optionId:answerId, now:time+1});
    return quizReducer(state, {type:"NEXT", sessionId:id, index:0, now:time+2}).session;
  };
  const question = getQuestion("react-01");
  const correctId = question.options.find(o => o.isCorrect).id;
  const incorrectId = question.options.find(o => !o.isCorrect).id;
  const older = attempt("older", 1, correctId);
  const newer = attempt("newer", 100, incorrectId);
  const map = learningOverview([older, newer]);
  const react = map.topics.find(topic => topic.id === "react");
  assert.equal(react.total, 8);
  assert.equal(react.seen, 1);
  assert.equal(react.correct, 0);
  assert.deepEqual(react.missedIds, ["react-01"]);
  assert.equal(react.unseenIds.length, 7);
  assert.equal(map.focus.id, "react");
  assert.equal(map.focus.practiceIds.length, 8);
  const recovered = learningOverview([attempt("recovered", 200, correctId), newer, older]);
  assert.equal(recovered.topics.find(topic => topic.id === "react").correct, 1);
  assert.equal(recovered.topics.find(topic => topic.id === "react").seen, 1);
});
