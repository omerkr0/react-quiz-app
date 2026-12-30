/* eslint-disable react/prop-types */
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import quizData, { categories, difficulties } from "../data/QuizData";
import { matchingQuestions, summary } from "../lib/quizEngine";
import { categoryLabel, categoryDescription, difficultyLabel, percentLabel, t } from "../lib/i18n";
import LearningMap from "./LearningMap";

function Home({ state, start, lang }) {
  const navigate = useNavigate();
  const [category, setCategory] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [mode, setMode] = useState("practice");
  const [count, setCount] = useState(5);
  const available = matchingQuestions(category, difficulty).length;
  const chosenCount = Math.min(count, available);
  const totalCorrect = state.history.reduce((acc, result) => acc + summary(result).correct, 0);
  const totalQuestions = state.history.reduce((acc, result) => acc + result.questions.length, 0);
  const accuracy = totalQuestions ? Math.round(totalCorrect * 100 / totalQuestions) : null;
  const active = Boolean(state.session && state.session.phase !== "complete");

  const begin = (event) => {
    event.preventDefault();
    if (!chosenCount) return;
    start({ category, difficulty, mode, count: chosenCount });
    navigate("/quiz");
  };

  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow"><span /> {t(lang, "heroBadge")}</p>
          <h1>{t(lang, "heroLine1")}<br /><em>{t(lang, "heroLine2")}</em></h1>
          <p className="intro">{t(lang, "heroIntro")}</p>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="code-window"><div className="code-dots"><i /><i /><i /><span>learning.ts</span></div><code><span className="code-purple">const</span> progress = <span className="code-green">await</span><br />&nbsp;&nbsp;practice(<span className="code-yellow">&quot;{t(lang, "codeDay")}&quot;</span>);<br /><br /><span className="code-comment">{t(lang, "codeComment")}</span></code><span className="code-success">{t(lang, "codeSuccess")}</span></div>
        </div>
      </section>
      <div className="stats-grid">
        <article className="stat"><span>{t(lang, "bank")}</span><strong>{quizData.length}</strong><small>{t(lang, "topicCount", { count: categories.length })}</small></article>
        <article className="stat"><span>{t(lang, "sessions")}</span><strong>{state.history.length}</strong><small>{t(lang, "localHistory")}</small></article>
        <article className="stat"><span>{t(lang, "accuracy")}</span><strong>{accuracy === null ? "—" : percentLabel(lang, accuracy)}</strong><small>{totalQuestions ? t(lang, "accuracyDetail", { correct: totalCorrect, total: totalQuestions }) : t(lang, "firstQuiz")}</small></article>
      </div>
      {active && <section className="resume"><div><h2>{t(lang, "resumeTitle")}</h2><p>{t(lang, "resumeText", { done: state.session.answers.length, total: state.session.questions.length })}</p></div><Link to="/quiz" className="button secondary">{t(lang, "resume")} →</Link></section>}
      <form className="panel configuration" onSubmit={begin}>
        <div className="section-heading"><div><p className="eyebrow">{t(lang, "topicSelection")}</p><h2 id="category-legend">{t(lang, "chooseTopic")}</h2></div><span className="pill">{t(lang, "available", { count: available })}</span></div>
        <div className="category-grid" role="radiogroup" aria-labelledby="category-legend">
          {[{ id: "all", icon: "✦" }, ...categories].map((item) => (
            <label className={`category-card ${category === item.id ? "selected" : ""}`} key={item.id}>
              <input type="radio" name="category" value={item.id} checked={category === item.id} onChange={() => setCategory(item.id)} />
              <span className="category-icon" aria-hidden="true">{item.icon}</span><strong>{categoryLabel(lang, item.id)}</strong><small>{categoryDescription(lang, item.id)}</small>
            </label>
          ))}
        </div>
        <div className="field-grid">
          <label className="field"><span>{t(lang, "difficulty")}</span><select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>{difficulties.map((d) => <option value={d.id} key={d.id}>{difficultyLabel(lang, d.id)}</option>)}</select></label>
          <label className="field"><span>{t(lang, "quantity")}</span><select value={chosenCount} onChange={(e) => setCount(Number(e.target.value))}>{[...new Set([5, 10, 15].map((n) => Math.min(n, available)))].map((n) => <option key={n} value={n}>{t(lang, "questionCount", { count: n })}</option>)}</select></label>
        </div>
        <fieldset className="mode-field"><legend>{t(lang, "mode")}</legend><div className="mode-grid">
          <label className={`mode ${mode === "practice" ? "selected" : ""}`}><input type="radio" name="mode" checked={mode === "practice"} onChange={() => setMode("practice")} /><div><strong>{t(lang, "practice")}</strong><small>{t(lang, "practiceDesc")}</small></div></label>
          <label className={`mode ${mode === "timed" ? "selected" : ""}`}><input type="radio" name="mode" checked={mode === "timed"} onChange={() => setMode("timed")} /><div><strong>{t(lang, "timed")}</strong><small>{t(lang, "timedDesc")}</small></div></label>
        </div></fieldset>
        <div className="start-row"><p>{t(lang, active ? "overwrite" : "startHint")}</p><button className="button primary" disabled={!chosenCount} type="submit">{t(lang, active ? "newStart" : "start")} <span>→</span></button></div>
      </form>
      <LearningMap history={state.history} active={active} start={start} lang={lang} />
    </>
  );
}
export default Home;
