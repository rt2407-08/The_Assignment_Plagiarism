import { useEffect } from 'react';
import {
  getLanguageName,
  getQuestionsFromAssignment,
} from '../../utils/submissionParser';

function formatDate(date) {
  if (!date) return 'N/A';
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return 'N/A';
  return parsed.toLocaleDateString();
}

export default function AssignmentDetailsModal({
  assignment,
  copiedCode,
  onCopyCode,
  onViewReports,
  onClose,
}) {
  useEffect(() => {
    if (!assignment) return undefined;

    document.body.style.overflow = 'hidden';

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [assignment, onClose]);

  if (!assignment) return null;

  const questions = getQuestionsFromAssignment(assignment);
  const submissions = Array.isArray(assignment.submissions)
    ? assignment.submissions
    : [];
  const code = assignment.code || assignment.assignmentCode || 'VT-XXXXXX';
  const isCopied = copiedCode === code;

  const minLimit = assignment.minWords ?? questions[0]?.minWords ?? 0;
  const maxLimit = assignment.maxWords ?? questions[0]?.maxWords ?? null;
  const limitLabel =
    maxLimit !== null && maxLimit !== undefined
      ? `${minLimit} – ${maxLimit}`
      : `${minLimit}+`;

  return (
    <div
      className="dash-modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="dash-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="view-assignment-title"
      >
        <div className="dash-modal-header">
          <div>
            <span className="dash-modal-eyebrow">ASSIGNMENT DETAILS</span>
            <h2 id="view-assignment-title">
              {assignment.title || 'Untitled Assignment'}
            </h2>
            <p>
              Created {formatDate(assignment.createdAt)} ·{' '}
              {submissions.length}{' '}
              {submissions.length === 1 ? 'submission' : 'submissions'}
            </p>
          </div>

          <button
            type="button"
            className="dash-modal-close"
            onClick={onClose}
            aria-label="Close assignment details"
          >
            ×
          </button>
        </div>

        <div className="dash-modal-body">
          <div className="dash-assignment-meta">
            <button
              type="button"
              className="dash-code-pill"
              title="Click to copy code"
              onClick={() => onCopyCode(code)}
            >
              {isCopied ? `${code} ✓ Copied` : `${code} ⧉`}
            </button>
            <span className="dash-sub-pill">
              {questions.length}{' '}
              {questions.length === 1 ? 'question' : 'questions'}
            </span>
            <span className="dash-sub-pill">Limit: {limitLabel}</span>
            {Number.isFinite(Number(assignment.similarityThreshold)) && (
              <span className="dash-sub-pill">
                Threshold: {assignment.similarityThreshold}%
              </span>
            )}
          </div>

          {assignment.description && (
            <div className="dash-question-card">
              <strong style={{ fontSize: '13px' }}>Description</strong>
              <p style={{ margin: 0, fontSize: '13px', whiteSpace: 'pre-wrap' }}>
                {assignment.description}
              </p>
            </div>
          )}

          <div className="dash-questions-list">
            <div className="dash-questions-header">
              <div>
                <label>Questions ({questions.length})</label>
                <p>Questions and constraints visible to students.</p>
              </div>
            </div>

            {questions.length === 0 ? (
              <div className="dash-question-card">
                <p style={{ margin: 0, fontSize: '13px' }}>
                  No questions found for this assignment.
                </p>
              </div>
            ) : (
              questions.map((question, index) => {
                const isCode = question.type === 'code';
                const qTypeLabel = isCode
                  ? `Coding · ${getLanguageName(question.language)}`
                  : 'Text answer';

                return (
                  <div
                    className="dash-question-card"
                    key={question._id || question.id || index}
                  >
                    <div className="dash-question-card-top">
                      <div className="dash-question-badge-row">
                        <span className="dash-qnum">Q{index + 1}</span>
                        <strong>{qTypeLabel}</strong>
                      </div>
                    </div>
                    <p
                      style={{
                        margin: 0,
                        fontSize: '13px',
                        lineHeight: 1.6,
                        whiteSpace: 'pre-wrap',
                      }}
                    >
                      {question.question}
                    </p>
                  </div>
                );
              })
            )}
          </div>

          <div className="dash-questions-list">
            <div className="dash-questions-header">
              <div>
                <label>Student submissions ({submissions.length})</label>
                <p>Students who have submitted responses for this code.</p>
              </div>
            </div>

            {submissions.length === 0 ? (
              <div className="dash-question-card">
                <p style={{ margin: 0, fontSize: '13px' }}>
                  No student submissions yet. Share code{' '}
                  <strong>{code}</strong> with your students.
                </p>
              </div>
            ) : (
              submissions.map((sub, index) => (
                <div
                  className="dash-question-card"
                  key={sub._id || sub.id || index}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <div>
                    <strong style={{ fontSize: '13px' }}>
                      {sub.studentName || 'Unknown student'}
                    </strong>
                    <p style={{ margin: '2px 0 0', fontSize: '12px' }}>
                      ID: {sub.studentId || 'N/A'}
                    </p>
                  </div>
                  <span style={{ fontSize: '12px' }}>
                    {formatDate(sub.submittedAt || sub.createdAt)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="dash-modal-footer">
          <button
            type="button"
            className="dash-btn-outline"
            onClick={() => {
              onClose();
              onViewReports(assignment.idStr);
            }}
          >
            Similarity Report →
          </button>
          <button type="button" className="dash-btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
