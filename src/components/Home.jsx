/* eslint-disable react/prop-types */
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import quizData, { categories, difficulties } from "../data/QuizData";
import { matchingQuestions, summary } from "../lib/quizEngine";

function Home({ state, start }) {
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
  const active = state.session && state.session.phase !== "complete";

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
          <p className="eyebrow"><span /> INTERACTIVE DEVELOPER QUIZ</p>
          <h1>Bilgini ölç.<br /><em>Seviyeni yükselt.</em></h1>
          <p className="intro">Web geliştirmeden backend&apos;e, gerçek teknik sorularla pratik yap. Cevapları öğren, gelişimini takip et.</p>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="code-window"><div className="code-dots"><i /><i /><i /><span>learning.ts</span></div><code><span className="code-purple">const</span> progress = <span className="code-green">await</span><br />&nbsp;&nbsp;practice(<span className="code-yellow">&quot;every day&quot;</span>);<br /><br /><span className="code-comment">{"// small steps. real skills."}</span></code><span className="code-success">✓ next level unlocked</span></div>
        </div>
      </section>
      <div className="stats-grid">
        <article className="stat"><span>Soru bankası</span><strong>{quizData.length}</strong><small>{categories.length} farklı konu</small></article>
        <article className="stat"><span>Tamamlanan oturum</span><strong>{state.history.length}</strong><small>Bu tarayıcıdaki geçmiş</small></article>
        <article className="stat"><span>Genel başarı</span><strong>{accuracy === null ? "—" : `% ${accuracy}`}</strong><small>{totalQuestions ? `${totalCorrect} doğru / ${totalQuestions} soru` : "İlk quiz'ini tamamla"}</small></article>
      </div>
      {active && <section className="resume"><div><h2>Devam eden quiz&apos;in var</h2><p>{state.session.answers.length}/{state.session.questions.length} soru cevaplandı. İlerlemen bu tarayıcıda saklanır.</p></div><Link to="/quiz" className="button secondary">Kaldığın yerden devam et →</Link></section>}
      <form className="panel configuration" onSubmit={begin}>
        <div className="section-heading"><div><p className="eyebrow">01 / KONU SEÇİMİ</p><h2>Neleri öğrenmek istersin?</h2></div><span className="pill">{available} uygun soru</span></div>
        <div className="category-grid">
          {[{ id: "all", label: "Karışık", icon: "✦", description: "Tüm konulardan dengeli pratik" }, ...categories].map((item) => (
            <label className={`category-card ${category === item.id ? "selected" : ""}`} key={item.id}>
              <input type="radio" name="category" value={item.id} checked={category === item.id} onChange={() => setCategory(item.id)} />
              <span className="category-icon">{item.icon}</span><strong>{item.label}</strong><small>{item.description}</small>
            </label>
          ))}
        </div>
        <div className="field-grid">
          <label className="field"><span>Zorluk seviyesi</span><select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>{difficulties.map((d) => <option value={d.id} key={d.id}>{d.label}</option>)}</select></label>
          <label className="field"><span>Soru sayısı</span><select value={chosenCount} onChange={(e) => setCount(Number(e.target.value))}>{[...new Set([5, 10, 15].map((n) => Math.min(n, available)))].map((n) => <option key={n} value={n}>{n} soru</option>)}</select></label>
        </div>
        <fieldset className="mode-field"><legend>Çalışma modu</legend><div className="mode-grid">
          <label className={`mode ${mode === "practice" ? "selected" : ""}`}><input type="radio" name="mode" checked={mode === "practice"} onChange={() => setMode("practice")} /><div><strong>Pratik</strong><small>Süre sınırı yok. Kendi hızında ilerle.</small></div></label>
          <label className={`mode ${mode === "timed" ? "selected" : ""}`}><input type="radio" name="mode" checked={mode === "timed"} onChange={() => setMode("timed")} /><div><strong>Zamana karşı</strong><small>Her soru için 30 saniye.</small></div></label>
        </div></fieldset>
        <div className="start-row"><p>{active ? "Yeni quiz başlatmak devam eden oturumun yerini alır." : "Her sorudan sonra doğru cevabı ve açıklamasını gör."}</p><button className="button primary" disabled={!chosenCount} type="submit">{active ? "Yeni quiz başlat" : "Quiz'i başlat"} <span>→</span></button></div>
      </form>
    </>
  );
}
export default Home;
