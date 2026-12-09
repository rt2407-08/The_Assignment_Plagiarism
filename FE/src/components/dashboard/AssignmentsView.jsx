import { useState } from 'react';
import AssignmentDetailsModal from './AssignmentDetailsModal';

export default function AssignmentsView({
  assignments,
  submissions,
  onCreateClick,
  onViewAssignmentReports,
  onDeleteAssignment,
}) {
  const [search, setSearch] = useState('');
  const [copiedCode, setCopiedCode] = useState('');
  const [viewingAssignment, setViewingAssignment] = useState(null);

  function handleCopyCode(code) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).then(() => {
        setCopiedCode(code);
        setTimeout(() => {
          setCopiedCode((prev) => (prev === code ? '' : prev));
        }, 1500);
      });
    }
  }

  const enriched = assignments.map((assignment) => {
    const idStr = String(assignment._id || assignment.id || '');
    const code = assignment.assignmentCode || assignment.code || 'VT-XXXXXX';
    const questions = Array.isArray(assignment.questions)
      ? assignment.questions
      : [];
    const codeCount = questions.filter((q) => q.type === 'code').length;
    const textCount = questions.length - codeCount;
    const matchedSubmissions = submissions.filter((sub) => {
      const subAssignId = String(sub.assignmentId?._id || sub.assignmentId || '');
      return subAssignId === idStr;
    });

    return {
      ...assignment,
      idStr,
      code,
      questions,
      codeCount,
      textCount,
      submissions: matchedSubmissions,
      submissionCount: matchedSubmissions.length,
    };
  });

  const query = search.trim().toLowerCase();
  const visibleAssignments = query
    ? enriched.filter(
        (a) =>
          (a.title || '').toLowerCase().includes(query) ||
          a.code.toLowerCase().includes(query)
      )
    : enriched;

  return (
    <section className="reports-panel">
      <div className="panel-heading">
        <div>
          <h3>Your assignments</h3>
          <p>
            Create assignments, share codes with students, and jump straight to
            their similarity reports.
          </p>
        </div>

        <div className="dash-assignments-toolbar">
          <div className="search-box">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search title or code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="dash-btn-primary"
            onClick={onCreateClick}
          >
            + Create Assignment
          </button>
        </div>
      </div>

      {visibleAssignments.length === 0 ? (
        <div className="empty-state">
          <h4>
            {assignments.length === 0
              ? 'No assignments yet'
              : 'No matching assignments'}
          </h4>
          <p>
            {assignments.length === 0
              ? 'Create your first assignment to generate a student submission code.'
              : 'Try searching with a different title or assignment code.'}
          </p>
          {assignments.length === 0 && (
            <button
              type="button"
              className="dash-btn-primary"
              style={{ marginTop: '14px' }}
              onClick={onCreateClick}
            >
              + Create your first assignment
            </button>
          )}
        </div>
      ) : (
        <div className="dash-assignments-grid">
          {visibleAssignments.map((assignment) => {
            const isCopied = copiedCode === assignment.code;
            return (
              <div
                className="dash-assignment-card"
                key={assignment.idStr || assignment.code}
              >
                <div className="dash-assignment-main">
                  <div className="dash-assignment-title-row">
                    <h4>{assignment.title || 'Untitled Assignment'}</h4>
                    <button
                      type="button"
                      className="dash-code-pill"
                      title="Click to copy code"
                      onClick={() => handleCopyCode(assignment.code)}
                    >
                      {isCopied
                        ? `${assignment.code} ✓ Copied`
                        : `${assignment.code} ⧉`}
                    </button>
                  </div>

                  <div className="dash-assignment-meta">
                    <span>
                      {assignment.questions.length}{' '}
                      {assignment.questions.length === 1
                        ? 'question'
                        : 'questions'}
                    </span>
                    {assignment.textCount > 0 && (
                      <span>{assignment.textCount} text</span>
                    )}
                    {assignment.codeCount > 0 && (
                      <span>{assignment.codeCount} coding</span>
                    )}
                    <span className="dash-sub-pill">
                      {assignment.submissionCount}{' '}
                      {assignment.submissionCount === 1
                        ? 'submission'
                        : 'submissions'}
                    </span>
                  </div>
                </div>

                <div className="dash-assignment-actions">
                  <button
                    type="button"
                    className="dash-btn-secondary"
                    style={{ padding: '8px 14px', fontSize: '12px' }}
                    onClick={() => setViewingAssignment(assignment)}
                  >
                    View Assignment
                  </button>
                  <button
                    type="button"
                    className="dash-btn-outline"
                    onClick={() => onViewAssignmentReports(assignment.idStr)}
                  >
                    Similarity Report →
                  </button>
                  <button
                    type="button"
                    className="dash-btn-danger"
                    onClick={() =>
                      onDeleteAssignment(
                        assignment._id || assignment.code,
                        assignment.title
                      )
                    }
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="table-footer">
        Showing {visibleAssignments.length} of {assignments.length} assignments
      </div>

      <AssignmentDetailsModal
        assignment={viewingAssignment}
        copiedCode={copiedCode}
        onCopyCode={handleCopyCode}
        onViewReports={onViewAssignmentReports}
        onClose={() => setViewingAssignment(null)}
      />
    </section>
  );
}
