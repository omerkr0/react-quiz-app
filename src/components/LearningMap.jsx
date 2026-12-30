/* eslint-disable react/prop-types */
import { useNavigate } from "react-router-dom";
import { learningOverview } from "../lib/quizEngine";
import { categoryLabel, percentLabel, t } from "../lib/i18n";

export default function LearningMap({ history, active, start, lang }) {
  const navigate = useNavigate();
  const { topics, focus } = learningOverview(history);
  const begin = () => {
    if (active || !focus) return;
    start({ category: focus.id, difficulty: "all", mode: "practice", questionIds: focus.practiceIds.slice(0, 8) });
    navigate("/quiz");
  };
  return <section className="panel learning-map" aria-labelledby="learning-title">
    <div className="section-heading"><div><p className="eyebrow">{t(lang, "learningBadge")}</p><h2 id="learning-title">{t(lang, "learningTitle")}</h2></div></div>
    <p className="learning-hint">{t(lang, "learningHint")}</p>
    <div className="learning-grid">{topics.map((topic) => {
      const label = categoryLabel(lang, topic.id);
      const coverage = Math.round(topic.seen * 100 / topic.total);
      const accuracy = topic.seen ? Math.round(topic.correct * 100 / topic.seen) : 0;
      return <article key={topic.id} className="learning-card">
        <h3>{label}</h3>
        <p className="learning-coverage">{t(lang, "seen", { seen: topic.seen, total: topic.total })}</p>
        <div className="progress-track coverage-track" role="progressbar" aria-label={t(lang, "coverage", { topic: label })} aria-valuenow={coverage}><div style={{ width: `${coverage}%` }} /></div>
        <p className="learning-accuracy">{topic.seen ? t(lang, "lastCorrect", { correct: topic.correct }) : t(lang, "noTopicData")} {topic.seen > 0 && <strong>{percentLabel(lang, accuracy)}</strong>}</p>
        {topic.seen > 0 && <div className="progress-track" role="progressbar" aria-label={t(lang, "progressLabel", { topic: label })} aria-valuenow={accuracy}><div style={{ width: `${accuracy}%` }} /></div>}
      </article>;
    })}</div>
    <div className="focus-card"><div><p className="eyebrow">{t(lang, "focusTitle")}</p><h3>{focus ? categoryLabel(lang, focus.id) : t(lang, "great")}</h3><p>{focus ? t(lang, "focusBody", { count: focus.practiceIds.length }) : t(lang, "focusCompleted")}</p>{focus && active && <p>{t(lang, "focusActive")}</p>}</div>
      {focus && <button className="button secondary" type="button" disabled={active} onClick={begin}>{t(lang, "focusStart", { topic: categoryLabel(lang, focus.id) })} →</button>}
    </div>
  </section>;
}
