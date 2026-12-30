/* eslint-disable react/prop-types */
function Question({ question, answer, onAnswer }) {
  const feedback = Boolean(answer);
  const correct = question.options.find((option) => option.isCorrect);
  return (
    <>
      <h1 className="question-title" id="question-heading">{question.text}</h1>
      <div className="option-grid" aria-labelledby="question-heading">
        {question.options.map((option, index) => {
          const chosen = answer?.optionId === option.id;
          const status = feedback ? (option.isCorrect ? "correct" : chosen ? "incorrect" : "muted") : "";
          return <button type="button" key={option.id} className={`option ${status}`} onClick={() => onAnswer(option.id)} disabled={feedback}>
            <span className="option-letter">{String.fromCharCode(65 + index)}</span><span>{option.text}</span>
            {feedback && option.isCorrect && <span className="option-status">✓ Doğru</span>}
            {feedback && chosen && !option.isCorrect && <span className="option-status">✕ Seçimin</span>}
          </button>;
        })}
      </div>
      {feedback && <div className={`feedback ${answer.optionId === correct.id ? "positive" : "neutral"}`} aria-live="polite">
        <strong>{answer.expired ? "Süre doldu" : answer.optionId === null ? "Soru geçildi" : answer.optionId === correct.id ? "Doğru cevap!" : "Bu sefer olmadı"}</strong>
        {answer.optionId !== correct.id && <p>Doğru cevap: <b>{correct.text}</b></p>}
        <p>{question.explanation}</p>
      </div>}
    </>
  );
}
export default Question;
