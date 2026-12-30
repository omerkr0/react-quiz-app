/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { categories, difficulties } from "../data/QuizData";
import { currentQuestion, QUESTION_TIME } from "../lib/quizEngine";
import Question from "./Question";

function Quiz({ session, dispatch }) {
  const question = currentQuestion(session);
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
      <div className="quiz-top"><Link to="/">← Keşfet&apos;e dön</Link><span className="pill">{session.mode === "timed" ? "Zamana karşı" : "Pratik modu"}</span></div>
      <div className="quiz-progress">
        <div><strong>Soru {index + 1} <span>/ {session.questions.length}</span></strong><span>{session.answers.length} tamamlandı</span></div>
        <div className="progress-track" role="progressbar" aria-label="Quiz ilerlemesi" aria-valuenow={Math.round(progress)}><div style={{ width: `${progress}%` }} /></div>
      </div>
      <article className="panel question-panel">
        <div className="section-heading" ref={headingRef} tabIndex={-1}>
          <div className="question-badges"><span className="pill">{categories.find((c) => c.id === question.category).label}</span><span className="pill plain">{difficulties.find((d) => d.id === question.difficulty).label}</span></div>
          {remaining !== null && <span className={`timer ${remaining <= 5 ? "urgent" : ""}`} role="timer" aria-label="Kalan saniye">◷ {remaining} sn <span className="timer-track" aria-hidden="true"><i style={{ width: `${Math.min(100, remaining * 100_000 / QUESTION_TIME)}%` }} /></span></span>}
        </div>
        <Question question={question} answer={feedback ? session.answers[index] : null} onAnswer={answer} />
        <div className="quiz-actions">
          {!feedback ? <><button type="button" className="button ghost" onClick={() => answer(null)}>Bu soruyu geç</button><p>Cevabını seçince açıklama gösterilir.</p></> : <><span className="review-label">{index + 1 === session.questions.length ? "Son soru tamamlandı" : "Hazır olduğunda devam et"}</span><button className="button primary" onClick={next}>{index + 1 === session.questions.length ? "Sonucu göster" : "Sonraki soru"} →</button></>}
        </div>
      </article>
    </section>
  );
}
export default Quiz;
