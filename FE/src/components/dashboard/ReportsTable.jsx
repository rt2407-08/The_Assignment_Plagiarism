function getStatusLabel(similarity) {
  if (similarity >= 60) return 'High similarity';
  if (similarity >= 30) return 'Moderate similarity';
  return 'Lower similarity';
}

function getStatusBadgeClass(similarity) {
  if (similarity >= 60) return 'high';
  if (similarity >= 30) return 'review';
  return 'low';
}

function formatDate(date) {
  if (!date) return 'N/A';
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return 'N/A';
  return parsed.toLocaleDateString();
}

export default function ReportsTable({
  assignments,
  selectedAssignmentId,
  onAssignmentFilterChange,
  totalCount,
  filteredReports,
  search,
  onSearchChange,
  activeTab,
  onTabChange,
  flaggedCount,
  reviewCount,
  threshold,
  onThresholdChange,
  onSelectReport,
}) {
  const tabs = ['All reports', 'Flagged pairs', 'Moderate (30–59%)'];

  return (
    <section className="reports-panel">
      <div className="panel-heading">
        <div>
          <h3>Similarity reports</h3>
          <p>
            Click any row to inspect question-by-question answers and code
            similarity metrics.
          </p>
        </div>

        <div className="dash-filter-bar">
          {assignments.length > 0 && (
            <select
              className="dash-select"
              aria-label="Filter by assignment"
              value={selectedAssignmentId}
              onChange={(e) => onAssignmentFilterChange(e.target.value)}
            >
              <option value="all">All assignments</option>
              {assignments.map((a) => {
                const id = String(a._id || a.id || '');
                const code = a.assignmentCode || a.code || '';
                return (
                  <option key={id || code} value={id}>
                    {a.title || 'Untitled'} ({code})
                  </option>
                );
              })}
            </select>
          )}

          <div className="search-box">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search students or assignments..."
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="report-tabs">
        {tabs.map((tab) => (
          <button
            type="button"
            key={tab}
            className={activeTab === tab ? 'tab active' : 'tab'}
            onClick={() => onTabChange(tab)}
          >
            {tab}
            {tab === 'Flagged pairs' && flaggedCount > 0 && (
              <span className="tab-count">{flaggedCount}</span>
            )}
            {tab === 'Moderate (30–59%)' && reviewCount > 0 && (
              <span className="tab-count">{reviewCount}</span>
            )}
          </button>
        ))}
      </div>

      <div className="threshold-row">
        <div>
          <strong>Similarity threshold</strong>
          <p>Show pairs at or above this percentage.</p>
        </div>

        <div className="threshold-control">
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={threshold}
            onChange={(event) => onThresholdChange(Number(event.target.value))}
          />
          <span>{threshold}%</span>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>STUDENT PAIR</th>
              <th>ASSIGNMENT</th>
              <th>SIMILARITY</th>
              <th>STATUS</th>
              <th>SUBMITTED</th>
            </tr>
          </thead>

          <tbody>
            {filteredReports.map((report) => (
              <tr
                key={report._id}
                onClick={() => onSelectReport(report)}
                style={{ cursor: 'pointer' }}
              >
                <td>
                  <div className="student-cell">
                    <div className="student-avatar">
                      {report.studentName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <strong>{report.studentName}</strong>
                      <p>{report.studentId}</p>
                    </div>
                  </div>
                </td>

                <td>
                  <div className="assignment-cell">
                    <strong>{report.assignmentName}</strong>
                    <p>Click to inspect comparison</p>
                  </div>
                </td>

                <td>
                  <div className="similarity-cell">
                    <strong>{report.similarity}%</strong>
                    <div className="similarity-track">
                      <div
                        className="similarity-fill"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(0, report.similarity)
                          )}%`,
                          background:
                            report.similarity >= 60
                              ? '#e05d4f'
                              : report.similarity >= 30
                                ? '#d5a34e'
                                : '#168779',
                        }}
                      />
                    </div>
                  </div>
                </td>

                <td>
                  <span
                    className={`status-badge ${getStatusBadgeClass(
                      report.similarity
                    )}`}
                  >
                    {getStatusLabel(report.similarity)}
                  </span>
                </td>

                <td>{formatDate(report.createdAt || report.submittedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredReports.length === 0 && (
          <div className="empty-state">
            <h4>No reports found</h4>
            <p>
              Try lowering the similarity threshold or changing your search,
              assignment filter, or selected tab.
            </p>
          </div>
        )}
      </div>

      <div className="table-footer">
        Showing {filteredReports.length} of {totalCount} reports
      </div>
    </section>
  );
}
