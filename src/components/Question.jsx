/* eslint-disable react/prop-types */
import { t } from "../lib/i18n";

function Question({ question, answer, onAnswer, headingRef, lang }) {
  const feedback = Boolean(answer);
  const correct = question.options.find((option) => option.isCorrect);
  return (
    <>
      <h1 className="question-title" id="question-heading" tabIndex={-1} ref={headingRef}>{question.text}</h1>
      <div className="option-grid" aria-labelledby="question-heading">
        {question.options.map((option, index) => {
          const chosen = answer?.optionId === option.id;
          const status = feedback ? (option.isCorrect ? "correct" : chosen ? "incorrect" : "muted") : "";
          return <button type="button" key={option.id} className={`option ${status}`} onClick={() => onAnswer(option.id)} disabled={feedback}>
            <span className="option-letter">{String.fromCharCode(65 + index)}</span><span>{option.text}</span>
            {feedback && option.isCorrect && <span className="option-status">✓ {t(lang, "correctTag")}</span>}
            {feedback && chosen && !option.isCorrect && <span className="option-status">✕ {t(lang, "yourChoice")}</span>}
          </button>;
        })}
      </div>
      {feedback && <div className={`feedback ${answer.optionId === correct.id ? "positive" : "neutral"}`} aria-live="polite">
        <strong>{t(lang, answer.expired ? "timeout" : answer.optionId === null ? "skipped" : answer.optionId === correct.id ? "correctFeedback" : "wrongFeedback")}</strong>
        {answer.optionId !== correct.id && <p>{t(lang, "correctAnswer")} <b>{correct.text}</b></p>}
        <p>{question.explanation}</p>
      </div>}
    </>
  );
}
export default Question;
