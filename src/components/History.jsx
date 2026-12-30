/* eslint-disable react/prop-types */
import { useState } from "react";
import { Link } from "react-router-dom";
import { categories } from "../data/QuizData";
import { getQuestion, summary } from "../lib/quizEngine";
import { categoryLabel, difficultyLabel, localeFor, modeLabel, percentLabel, t } from "../lib/i18n";
import { AnswerReview } from "./Result";

export default function History({ history, lang }) {
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("all");
  const [topic, setTopic] = useState("all");
  const visible = history.filter((session) =>
    (filter === "all" || session.mode === filter) &&
    (topic === "all" || session.questions.some(({ id }) => getQuestion(id).category === topic)));
  const format = new Intl.DateTimeFormat(localeFor(lang), { dateStyle: "medium", timeStyle: "short" });
  const selectedSession = visible.find((session) => session.id === selected);
  const clear = () => { setFilter("all"); setTopic("all"); };
  return (
    <section className="history-layout">
      <p className="eyebrow">{t(lang, "historyBadge")}</p><h1>{t(lang, "historyTitle")}</h1><p className="intro">{t(lang, "historyIntro")}</p>
      <div className="panel">
        <div className="section-heading history-heading"><h2>{t(lang, "historySessions")} <span className="pill">{visible.length}</span></h2><div className="history-filters"><label className="history-filter">{t(lang, "modeLabel")} <select aria-label={t(lang, "sessionMode")} value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">{t(lang, "all")}</option><option value="practice">{t(lang, "practice")}</option><option value="timed">{t(lang, "timed")}</option></select></label><label className="history-filter">{t(lang, "topicLabel")} <select aria-label={t(lang, "sessionTopic")} value={topic} onChange={(e) => setTopic(e.target.value)}><option value="all">{t(lang, "all")}</option>{categories.map((c) => <option key={c.id} value={c.id}>{categoryLabel(lang, c.id)}</option>)}</select></label></div></div>
        {visible.length === 0 ? <div className="empty"><span className="category-icon" aria-hidden="true">◎</span><h3>{t(lang, history.length ? "noHistoryMatch" : "noHistory")}</h3><p>{t(lang, "historyEmpty")}</p>{history.length ? <button type="button" className="button secondary" onClick={clear}>{t(lang, "clearFilters")}</button> : <Link className="button primary" to="/">{t(lang, "discover")} →</Link>}</div> :
          <div className="history-list">{visible.map((session) => {
            const result = summary(session);
            return <button key={session.id} type="button" className={`history-row ${selected === session.id ? "selected" : ""}`} aria-expanded={selected === session.id} onClick={() => setSelected(selected === session.id ? null : session.id)}>
              <div><strong>{categoryLabel(lang, session.category)}</strong><small>{format.format(new Date(session.finishedAt))} · {difficultyLabel(lang, session.difficulty)} · {modeLabel(lang, session.mode)}</small></div>
              <span className="history-score">{percentLabel(lang, result.percent)}<small>{t(lang, "rightOf", { correct: result.correct, total: result.total })}</small></span><span aria-hidden="true">›</span>
            </button>;
          })}</div>}
        {selectedSession && <section className="history-review"><h2>{t(lang, "sessionAnswers")}</h2><AnswerReview key={selectedSession.id} session={selectedSession} lang={lang} /></section>}
      </div>
    </section>
  );
}
