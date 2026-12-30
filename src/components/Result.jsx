/* eslint-disable react/prop-types */
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getQuestion, missedQuestionIds, summary } from "../lib/quizEngine";
import { categoryLabel, percentLabel, t } from "../lib/i18n";

export function AnswerReview({ session, lang }) {
  const [filter, setFilter] = useState("all");
  const missedIds = new Set(missedQuestionIds(session));
  const visible = session.questions.map((entry, index) => ({ ...entry, index })).filter(({ id }) => filter === "all" || missedIds.has(id));
  return <>
    <div className="review-filter" role="group" aria-label={t(lang, "review")}>
      <button className="filter-tab" type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>{t(lang, "reviewAll")} ({session.questions.length})</button>
      <button className="filter-tab" type="button" aria-pressed={filter === "missed"} onClick={() => setFilter("missed")}>{t(lang, "reviewMissed")} ({missedIds.size})</button>
    </div>
    {visible.length === 0 && <p className="learning-hint" role="status">{t(lang, "noMissed")}</p>}
    <div className="review-list">
      {visible.map(({ id, index }) => {
        const question = getQuestion(id, lang);
        const answer = session.answers[index];
        const chosen = question.options.find((opt) => opt.id === answer?.optionId);
        const correct = question.options.find((opt) => opt.isCorrect);
        const good = chosen?.isCorrect;
        return <details className="review-item" key={id}>
          <summary><span className={`review-icon ${good ? "good" : "bad"}`} aria-label={t(lang, good ? "correct" : chosen ? "incorrect" : "unanswered")}>{good ? "✓" : chosen ? "✕" : "–"}</span><span><small>{t(lang, "question", { number: index + 1 })}</small><strong>{question.text}</strong></span><span className="review-chevron" aria-hidden="true">+</span></summary>
          <div className="review-content"><p>{t(lang, "yourAnswer")} <b>{chosen?.text ?? t(lang, answer?.expired ? "timeout" : "noAnswer")}</b></p><p>{t(lang, "correctAnswer")} <b>{correct.text}</b></p><p>{question.explanation}</p></div>
        </details>;
      })}
    </div>
  </>;
}

function Result({ session, start, lang }) {
  const navigate = useNavigate();
  const result = summary(session);
  const missed = missedQuestionIds(session);
  const retry = () => {
    start({ category: "all", difficulty: "all", mode: "practice", questionIds: missed });
    navigate("/quiz");
  };
  return (
    <section className="result-layout">
      <div className="quiz-top"><Link to="/">← {t(lang, "back")}</Link><Link to="/history">{t(lang, "allHistory")} →</Link></div>
      <article className="panel result-hero">
        <div><p className="eyebrow"><span /> {t(lang, "resultBadge")}</p><h1>{t(lang, result.percent >= 80 ? "great" : result.percent >= 50 ? "good" : "keepPracticing")}</h1><p className="intro">{t(lang, "resultIntro")}</p></div>
        <div className="score-circle" style={{ "--score": `${result.percent}%` }}><div><strong>{percentLabel(lang, result.percent)}</strong><small>{t(lang, "score")}</small></div></div>
        <div className="result-stats"><div><strong>{result.correct}</strong><span>{t(lang, "correct")}</span></div><div><strong>{result.incorrect}</strong><span>{t(lang, "incorrect")}</span></div><div><strong>{result.skipped}</strong><span>{t(lang, "unanswered")}</span></div></div>
      </article>
      <div className="panel"><h2>{t(lang, "perTopic")}</h2><div className="category-results">{Object.entries(result.byCategory).map(([id, value]) => <div key={id}><div><strong>{categoryLabel(lang, id)}</strong><span>{value.correct} / {value.total}</span></div><div className="progress-track" role="progressbar" aria-label={categoryLabel(lang, id)} aria-valuenow={Math.round(value.correct * 100 / value.total)}><div style={{ width: `${value.correct * 100 / value.total}%` }} /></div></div>)}</div></div>
      <div className="panel"><div className="section-heading"><h2>{t(lang, "review")}</h2><span className="pill">{t(lang, "questionCount", { count: result.total })}</span></div><AnswerReview key={session.id} session={session} lang={lang} /><div className="start-row"><Link className="button secondary" to="/">{t(lang, "newQuiz")}</Link>{missed.length > 0 && <button className="button primary" onClick={retry}>{t(lang, "retry", { count: missed.length })} →</button>}</div></div>
    </section>
  );
}
export default Result;
