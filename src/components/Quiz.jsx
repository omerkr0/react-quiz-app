/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { currentQuestion, QUESTION_TIME } from "../lib/quizEngine";
import { categoryLabel, difficultyLabel, t } from "../lib/i18n";
import Question from "./Question";

function Quiz({ session, dispatch, lang }) {
  const question = currentQuestion(session, lang);
  const feedback = session.phase === "feedback";
  const [now, setNow] = useState(Date.now);
  const headingRef = useRef(null);
  const { deadline, index, id } = session;
  const remaining = deadline === null ? null : Math.max(0, Math.ceil((deadline - now) / 1000));
  useEffect(() => {
    setNow(Date.now());
    if (deadline === null) return;
    const tick = () => {
      const time = Date.now();
      setNow(time);
      if (time >= deadline) dispatch({ type: "ANSWER", index, sessionId: id, optionId: null, now: time });
    };
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [deadline, dispatch, index, id]);
  useEffect(() => { headingRef.current?.focus(); }, [index]);
  const answer = (optionId) => dispatch({ type: "ANSWER", index, sessionId: id, optionId, now: Date.now() });
  const next = () => dispatch({ type: "NEXT", index, sessionId: id, now: Date.now() });

  const progress = (session.answers.length / session.questions.length) * 100;
  return (
    <section className="quiz-layout">
      <div className="quiz-top"><Link to="/">← {t(lang, "back")}</Link><span className="pill">{t(lang, session.mode === "timed" ? "timed" : "practiceMode")}</span></div>
      <div className="quiz-progress">
        <div><strong>{t(lang, "question", { number: index + 1 })} <span>/ {session.questions.length}</span></strong><span>{t(lang, "completed", { count: session.answers.length })}</span></div>
        <div className="progress-track" role="progressbar" aria-label={t(lang, "quizProgress")} aria-valuenow={Math.round(progress)}><div style={{ width: `${progress}%` }} /></div>
        <ol className="question-steps" aria-label={t(lang, "quizProgress")}>
          {session.questions.map(({id: questionId}, position) => <li key={questionId} className={position === index ? "current" : position < session.answers.length ? "done" : ""} aria-current={position === index ? "step" : undefined} aria-label={t(lang, "question", { number: position + 1 })}>{position < index ? "✓" : position + 1}</li>)}
        </ol>
      </div>
      <article className="panel question-panel">
        <div className="section-heading">
          <div className="question-badges"><span className="pill">{categoryLabel(lang, question.category)}</span><span className="pill plain">{difficultyLabel(lang, question.difficulty)}</span></div>
          {remaining !== null && <span className={`timer ${remaining <= 5 ? "urgent" : ""}`} role="timer" aria-label={t(lang, "remainingSeconds")}>◷ {remaining} {t(lang, "seconds")} <span className="timer-track" aria-hidden="true"><i style={{ width: `${Math.min(100, remaining * 100_000 / QUESTION_TIME)}%` }} /></span></span>}
        </div>
        <Question question={question} answer={feedback ? session.answers[index] : null} onAnswer={answer} headingRef={headingRef} lang={lang} />
        <div className="quiz-actions">
          {!feedback ? <><button type="button" className="button ghost" onClick={() => answer(null)}>{t(lang, "skip")}</button><p>{t(lang, "feedbackHint")}</p></> : <><span className="review-label">{t(lang, index + 1 === session.questions.length ? "finalQuestion" : "ready")}</span><button className="button primary" onClick={next}>{t(lang, index + 1 === session.questions.length ? "showResult" : "next")} →</button></>}
        </div>
      </article>
    </section>
  );
}
export default Quiz;
