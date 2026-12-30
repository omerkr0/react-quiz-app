/* eslint-disable react/prop-types */
import { useState } from "react";
import { Link } from "react-router-dom";
import { categories, difficulties } from "../data/QuizData";
import { summary } from "../lib/quizEngine";
import { AnswerReview } from "./Result";

export default function History({ history }) {
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("all");
  const visible = history.filter((session) => filter === "all" || session.mode === filter);
  const format = new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short" });
  const selectedSession = visible.find((session) => session.id === selected);
  return (
    <section className="history-layout">
      <p className="eyebrow">ÖĞRENME TAKİBİ</p><h1>Quiz geçmişin</h1><p className="intro">Son 50 tamamlanan oturum bu tarayıcıda saklanır. Sonuçlarını tekrar inceleyebilirsin.</p>
      <div className="panel">
        <div className="section-heading"><h2>Oturumlar <span className="pill">{visible.length}</span></h2><label className="history-filter">Mod <select aria-label="Oturum modu" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">Tümü</option><option value="practice">Pratik</option><option value="timed">Zamana karşı</option></select></label></div>
        {visible.length === 0 ? <div className="empty"><span className="category-icon">◎</span><h3>{history.length ? "Bu modda tamamlanan quiz yok" : "Henüz tamamlanan quiz yok"}</h3><p>Bilgini test etmek için bir oturum başlat.</p><Link className="button primary" to="/">Keşfet →</Link></div> :
          <div className="history-list">{visible.map((session) => {
            const result = summary(session);
            return <button key={session.id} type="button" className={`history-row ${selected === session.id ? "selected" : ""}`} aria-expanded={selected === session.id} onClick={() => setSelected(selected === session.id ? null : session.id)}>
              <div><strong>{categories.find((c) => c.id === session.category)?.label ?? "Karışık"}</strong><small>{format.format(new Date(session.finishedAt))} · {difficulties.find((d) => d.id === session.difficulty).label} · {session.mode === "timed" ? "Zamana karşı" : "Pratik"}</small></div>
              <span className="history-score">%{result.percent}<small>{result.correct}/{result.total} doğru</small></span><span aria-hidden="true">›</span>
            </button>;
          })}</div>}
        {selectedSession && <section className="history-review"><h2>Oturum cevapları</h2><AnswerReview session={selectedSession} /></section>}
      </div>
    </section>
  );
}
