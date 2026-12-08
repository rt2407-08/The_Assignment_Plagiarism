import { useEffect, useState } from 'react';

function generateAssignmentCode() {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += characters[Math.floor(Math.random() * characters.length)];
  }
  return `VT-${code}`;
}

function createEmptyQuestion() {
  return { type: 'text', language: '', question: '' };
}

export default function CreateAssignmentModal({
  isOpen,
  instructor,
  onClose,
  onCreated,
  createAssignmentFn,
}) {
  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState([createEmptyQuestion()]);
  const [minWords, setMinWords] = useState(0);
  const [maxWords, setMaxWords] = useState(1000);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  function addQuestion() {
    setQuestions((prev) => [...prev, createEmptyQuestion()]);
  }

  function removeQuestion(index) {
    setQuestions((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, idx) => idx !== index);
    });
  }

  function updateQuestion(index, patch) {
    setQuestions((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('Please enter an assignment title.');
      return;
    }

    const min = Number(minWords);
    const max = Number(maxWords);

    if (min < 0 || max < 0) {
      setError('Word limits cannot be negative.');
      return;
    }
    if (max <= 0) {
      setError('Maximum limit must be greater than 0.');
      return;
    }
    if (min >= max) {
      setError('Maximum limit must be greater than minimum limit.');
      return;
    }

    const formattedQuestions = [];
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const cleanQuestion = String(q.question || '').trim();
      const type = q.type === 'code' ? 'code' : 'text';
      const language = type === 'code' ? q.language : null;

      if (!cleanQuestion) {
        setError(`Please enter Question ${i + 1}.`);
        return;
      }
      if (type === 'code' && !language) {
        setError(`Please select a programming language for Question ${i + 1}.`);
        return;
      }

      formattedQuestions.push({
        id: i + 1,
        type,
        language,
        question: cleanQuestion,
        minWords: min,
        maxWords: max,
      });
    }

    const code = generateAssignmentCode();
    const instructorId = String(instructor?.id || instructor?._id || '');
    const instructorEmail = (instructor?.email || '').trim().toLowerCase();

    setSubmitting(true);
    try {
      await createAssignmentFn({
        title: cleanTitle,
        assignmentCode: code,
        questions: formattedQuestions,
        minWords: min,
        maxWords: max,
        instructorId,
        instructorName: instructor?.name || 'Instructor',
        instructorEmail,
        similarityThreshold: 30,
      });

      setTitle('');
      setQuestions([createEmptyQuestion()]);
      setMinWords(0);
      setMaxWords(1000);
      setError('');
      onCreated(code);
    } catch (err) {
      console.error('Error creating assignment:', err);
      setError(
        err.message ||
          'Could not connect to the backend server. Please make sure it is running.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="dash-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="dash-modal" role="dialog" aria-modal="true" aria-labelledby="createModalHeading">
        <div className="dash-modal-header">
          <div>
            <span className="dash-modal-eyebrow">NEW ASSIGNMENT</span>
            <h2 id="createModalHeading">Create assignment</h2>
            <p>Add written or coding questions and generate a shareable code.</p>
          </div>

          <button
            type="button"
            className="dash-modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        <form className="dash-modal-form" onSubmit={handleSubmit}>
          <div className="dash-modal-body">
            <div className="dash-field">
              <label htmlFor="assignmentTitle">Assignment title</label>
              <input
                type="text"
                id="assignmentTitle"
                placeholder="e.g. Mid Semester Assignment"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="dash-questions-header">
              <div>
                <label>Questions ({questions.length})</label>
                <p>Each question can be written text or code.</p>
              </div>
              <button
                type="button"
                className="dash-btn-outline"
                onClick={addQuestion}
              >
                + Add Question
              </button>
            </div>

            <div className="dash-questions-list">
              {questions.map((q, index) => (
                <div className="dash-question-card" key={index}>
                  <div className="dash-question-card-top">
                    <div className="dash-question-badge-row">
                      <span className="dash-qnum">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <strong>Question {index + 1}</strong>
                    </div>

                    {questions.length > 1 && (
                      <button
                        type="button"
                        className="dash-qremove-btn"
                        onClick={() => removeQuestion(index)}
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="dash-qcontrols-grid">
                    <div className="dash-field">
                      <label>Question type</label>
                      <select
                        value={q.type}
                        onChange={(e) => {
                          const nextType = e.target.value;
                          updateQuestion(index, {
                            type: nextType,
                            language: nextType === 'code' ? q.language : '',
                          });
                        }}
                      >
                        <option value="text">Written Response</option>
                        <option value="code">Coding</option>
                      </select>
                    </div>

                    {q.type === 'code' && (
                      <div className="dash-field">
                        <label>Programming language</label>
                        <select
                          value={q.language}
                          onChange={(e) =>
                            updateQuestion(index, { language: e.target.value })
                          }
                          required
                        >
                          <option value="">Select language</option>
                          <option value="python">Python</option>
                          <option value="java">Java</option>
                          <option value="cpp">C++</option>
                          <option value="c">C</option>
                          <option value="javascript">JavaScript</option>
                        </select>
                      </div>
                    )}
                  </div>

                  <div className="dash-field">
                    <label>Prompt</label>
                    <textarea
                      rows={3}
                      placeholder={`Enter Question ${index + 1} prompt...`}
                      value={q.question}
                      onChange={(e) =>
                        updateQuestion(index, { question: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="dash-limits-grid">
              <div className="dash-field">
                <label htmlFor="minWords">Minimum words (written)</label>
                <input
                  type="number"
                  id="minWords"
                  min="0"
                  max="10000"
                  value={minWords}
                  onChange={(e) => setMinWords(Number(e.target.value))}
                  required
                />
              </div>

              <div className="dash-field">
                <label htmlFor="maxWords">Maximum words (written)</label>
                <input
                  type="number"
                  id="maxWords"
                  min="1"
                  max="10000"
                  value={maxWords}
                  onChange={(e) => setMaxWords(Number(e.target.value))}
                  required
                />
              </div>
            </div>

            {error && <div className="dash-modal-error">{error}</div>}
          </div>

          <div className="dash-modal-footer">
            <button
              type="button"
              className="dash-btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="dash-btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Creating...' : 'Create Assignment →'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
