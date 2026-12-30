/* eslint-disable react/prop-types */
import { Link, useNavigate } from "react-router-dom";
import { categories } from "../data/QuizData";
import { getQuestion, missedQuestionIds, summary } from "../lib/quizEngine";

export function AnswerReview({ session }) {
  return <div className="review-list">
    {session.questions.map(({ id }, index) => {
      const question = getQuestion(id);
      const answer = session.answers[index];
      const chosen = question.options.find((opt) => opt.id === answer?.optionId);
      const correct = question.options.find((opt) => opt.isCorrect);
      const good = chosen?.isCorrect;
      return <details className="review-item" key={id}>
        <summary><span className={`review-icon ${good ? "good" : "bad"}`}>{good ? "✓" : chosen ? "✕" : "–"}</span><span><small>Soru {index + 1}</small><strong>{question.text}</strong></span><span className="review-chevron">+</span></summary>
        <div className="review-content"><p>Senin cevabın: <b>{chosen?.text ?? (answer?.expired ? "Süre doldu" : "Cevaplanmadı")}</b></p><p>Doğru cevap: <b>{correct.text}</b></p><p>{question.explanation}</p></div>
      </details>;
    })}
  </div>;
}

function Result({ session, start }) {
  const navigate = useNavigate();
  const result = summary(session);
  const missed = missedQuestionIds(session);
  const retry = () => {
    start({ category: "all", difficulty: "all", mode: "practice", questionIds: missed });
    navigate("/quiz");
  };
  return (
    <section className="result-layout">
      <div className="quiz-top"><Link to="/">← Keşfet&apos;e dön</Link><Link to="/history">Tüm geçmiş →</Link></div>
      <article className="panel result-hero">
        <div><p className="eyebrow"><span /> OTURUM TAMAMLANDI</p><h1>{result.percent >= 80 ? "Harika ilerleme!" : result.percent >= 50 ? "İyi bir başlangıç!" : "Pratik yapmaya devam!"}</h1><p className="intro">Güçlü olduğun konuları ve tekrar edebileceğin soruları aşağıda incele.</p></div>
        <div className="score-circle" style={{ "--score": `${result.percent}%` }}><div><strong>%{result.percent}</strong><small>Başarı</small></div></div>
        <div className="result-stats"><div><strong>{result.correct}</strong><span>Doğru</span></div><div><strong>{result.incorrect}</strong><span>Yanlış</span></div><div><strong>{result.skipped}</strong><span>Cevapsız</span></div></div>
      </article>
      <div className="panel"><h2>Konu bazında performans</h2><div className="category-results">{Object.entries(result.byCategory).map(([id, value]) => <div key={id}><div><strong>{categories.find((c) => c.id === id).label}</strong><span>{value.correct} / {value.total}</span></div><div className="progress-track"><div style={{ width: `${value.correct * 100 / value.total}%` }} /></div></div>)}</div></div>
      <div className="panel"><div className="section-heading"><h2>Cevap inceleme</h2><span className="pill">{result.total} soru</span></div><AnswerReview session={session} /><div className="start-row"><Link className="button secondary" to="/">Yeni quiz</Link>{missed.length > 0 && <button className="button primary" onClick={retry}>Yanlışları ve boşları tekrar et ({missed.length}) →</button>}</div></div>
    </section>
  );
}
export default Result;
