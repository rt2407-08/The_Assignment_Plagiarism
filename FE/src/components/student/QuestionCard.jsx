import { getLanguageName, getWordCount } from '../../utils/submissionParser';

export default function QuestionCard({
  question,
  index,
  value,
  onChange,
}) {
  const isCode = question.type === 'code';
  const language = question.language || '';
  const languageName = getLanguageName(language);
  const questionText = question.question || question.text || '';

  const minWords = Number(question.minWords ?? 0);
  const maxWords = Number(question.maxWords ?? 10000);

  const words = getWordCount(value);
  const characters = String(value || '').length;
  const isAnswered = String(value || '').trim().length > 0;
  const isOverLimit = !isCode && words > maxWords;

  const wordLabel = words === 1 ? '1 word' : `${words} words`;
  const charLabel = characters === 1 ? '1 character' : `${characters} characters`;

  function handleCodeKeyDown(event) {
    if (!isCode || event.key !== 'Tab') return;
    event.preventDefault();
    const target = event.target;
    const start = target.selectionStart;
    const end = target.selectionEnd;
    const nextValue = `${value.slice(0, start)}    ${value.slice(end)}`;
    onChange(index, nextValue);
    requestAnimationFrame(() => {
      target.selectionStart = target.selectionEnd = start + 4;
    });
  }

  return (
    <article
      className={
        isCode
          ? 'vt-qcard vt-qcard-code'
          : 'vt-qcard vt-qcard-text'
      }
    >
      <div className="vt-qcard-header">
        <div className="vt-qcard-title-group">
          <div className="vt-qcard-num">
            {String(index + 1).padStart(2, '0')}
          </div>
          <div>
            <div className="vt-qcard-badges">
              <span className={isCode ? 'vt-qtype-pill code' : 'vt-qtype-pill text'}>
                {isCode ? `CODING · ${languageName.toUpperCase()}` : 'WRITTEN RESPONSE'}
              </span>
              {!isCode && (
                <span className="vt-qmeta-pill">
                  {minWords}–{maxWords} words
                </span>
              )}
            </div>
            <h3>Question {index + 1}</h3>
          </div>
        </div>

        <span className={isAnswered ? 'vt-qstatus done' : 'vt-qstatus pending'}>
          {isAnswered ? '✓ Answered' : 'Required'}
        </span>
      </div>

      <div className="vt-qprompt-box">
        <span className="vt-qprompt-label">PROMPT</span>
        <p className="vt-qprompt-text">{questionText}</p>
      </div>

      <div className="vt-qeditor-wrap">
        <label htmlFor={`answer-${index}`} className="vt-qeditor-label">
          {isCode ? `Your ${languageName} solution` : 'Your answer'}
        </label>

        {isCode ? (
          <div className="vt-code-shell">
            <div className="vt-code-topbar">
              <span className="vt-code-lang-dot" />
              <span>{languageName}</span>
              <span className="vt-code-hint">Tab inserts 4 spaces</span>
            </div>
            <textarea
              id={`answer-${index}`}
              className="student-answer vt-code-textarea"
              rows={12}
              placeholder={`Write your ${languageName} code here...`}
              spellCheck={false}
              value={value}
              onChange={(e) => onChange(index, e.target.value)}
              onKeyDown={handleCodeKeyDown}
              required
            />
          </div>
        ) : (
          <textarea
            id={`answer-${index}`}
            className="student-answer vt-text-textarea"
            rows={7}
            placeholder="Write a clear, well-structured answer..."
            value={value}
            onChange={(e) => onChange(index, e.target.value)}
            required
          />
        )}

        <div className="vt-qeditor-footer">
          <span className={isOverLimit ? 'vt-qcount-warn' : ''}>
            {wordLabel}
            {!isCode ? ` / ${maxWords} max` : ''}
          </span>
          <span>{charLabel}</span>
        </div>
      </div>
    </article>
  );
}
