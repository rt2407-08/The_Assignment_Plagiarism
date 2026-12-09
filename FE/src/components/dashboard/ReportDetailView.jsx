import { getLanguageName } from '../../utils/submissionParser';

function getStatusLabel(similarity) {
  if (similarity >= 60) return 'High similarity';
  if (similarity >= 30) return 'Moderate similarity';
  return 'Lower similarity';
}

function getBadgeClass(percentage) {
  if (percentage >= 60) return 'high';
  if (percentage >= 30) return 'review';
  return 'low';
}

export default function ReportDetailView({ report, onBack }) {
  const answersA = report.submissionA?.answers || [];
  const answersB = report.submissionB?.answers || [];

  return (
    <section className="reports-panel">
      <div className="panel-heading">
        <div>
          <h3>Detailed Similarity Report</h3>
          <p>{report.assignmentName}</p>
        </div>
        <button type="button" className="refresh-button" onClick={onBack}>
          ← Back to reports
        </button>
      </div>

      <div className="stats-grid" style={{ padding: '0 22px' }}>
        <div className="stat-card">
          <div className="stat-heading">Student A</div>
          <h3>{report.studentA || 'Unknown student'}</h3>
          <p>{report.studentIdA || 'N/A'}</p>
        </div>
        <div className="stat-card">
          <div className="stat-heading">Student B</div>
          <h3>{report.studentB || 'Unknown student'}</h3>
          <p>{report.studentIdB || 'N/A'}</p>
        </div>
        <div className="stat-card">
          <div className="stat-heading">Overall similarity</div>
          <h3>{report.similarity}%</h3>
          <p>
            <span className={`status-badge ${getBadgeClass(report.similarity)}`}>
              {getStatusLabel(report.similarity)}
            </span>
          </p>
        </div>
      </div>

      <div style={{ padding: '20px 22px' }}>
        <h3>Question-wise comparison</h3>

        {Array.isArray(report.questionResults) &&
        report.questionResults.length > 0 ? (
          report.questionResults.map((result, index) => {
            const questionNumber =
              result.questionNumber || result.questionIndex || index + 1;

            const answerA = answersA.find(
              (a) => Number(a.questionNumber) === Number(questionNumber)
            );
            const answerB = answersB.find(
              (a) => Number(a.questionNumber) === Number(questionNumber)
            );
            const promptText =
              answerA?.question || answerB?.question || '';
            const percentage = Number(result.percentage) || 0;
            const languageLabel =
              result.type === 'code'
                ? getLanguageName(result.language || answerA?.language || '')
                : '';

            return (
              <div
                key={index}
                className="stat-card"
                style={{ marginTop: '16px' }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <h4 style={{ margin: '0 0 6px' }}>
                      Question {questionNumber}
                    </h4>
                    <p style={{ margin: 0, color: '#718581', fontSize: '13px' }}>
                      {result.type === 'code'
                        ? `Code similarity analysis · ${languageLabel}`
                        : 'Text similarity analysis'}
                    </p>
                    {promptText && (
                      <p className="dash-detail-prompt">
                        Prompt: {promptText}
                      </p>
                    )}
                  </div>

                  {Number.isFinite(percentage) && (
                    <span className={`status-badge ${getBadgeClass(percentage)}`}>
                      {percentage}% similarity
                    </span>
                  )}
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                    gap: '12px',
                    marginTop: '18px',
                  }}
                >
                  {Object.entries(result)
                    .filter(
                      ([key, value]) =>
                        typeof value === 'number' &&
                        key !== 'questionNumber' &&
                        key !== 'questionIndex' &&
                        key !== 'percentage' &&
                        (key.toLowerCase().includes('similarity') ||
                          key.toLowerCase().includes('score'))
                    )
                    .map(([key, value]) => {
                      const percent =
                        Math.abs(value) <= 1
                          ? Math.round(value * 100)
                          : Math.round(value);
                      const safePercent = Math.min(100, Math.max(0, percent));
                      const label = key
                        .replace(/([A-Z])/g, ' $1')
                        .replace(/^./, (letter) => letter.toUpperCase())
                        .replace(/Similarity/i, ' similarity');

                      return (
                        <div key={key} className="dash-metric-tile">
                          <p className="dash-metric-label">{label}</p>
                          <strong className="dash-metric-value">
                            {safePercent}%
                          </strong>
                          <div className="dash-metric-track">
                            <div
                              style={{
                                height: '100%',
                                width: `${safePercent}%`,
                                background:
                                  safePercent >= 60
                                    ? '#e05d4f'
                                    : safePercent >= 30
                                      ? '#d6a23d'
                                      : '#168779',
                                borderRadius: '99px',
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>

                <h4 style={{ marginTop: '24px' }}>Submitted answers</h4>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                    gap: '14px',
                    marginTop: '12px',
                  }}
                >
                  {[
                    {
                      name: report.studentA || 'Student A',
                      answer: answerA,
                    },
                    {
                      name: report.studentB || 'Student B',
                      answer: answerB,
                    },
                  ].map((student, studentIndex) => (
                    <div key={studentIndex} className="dash-answer-tile">
                      <h4 style={{ marginTop: 0 }}>{student.name}</h4>
                      <pre
                        style={{
                          whiteSpace: 'pre-wrap',
                          overflowWrap: 'anywhere',
                          fontFamily: 'monospace',
                          fontSize: '13px',
                          lineHeight: 1.6,
                          marginBottom: 0,
                        }}
                      >
                        {student.answer?.answer ||
                          'No answer available for this question.'}
                      </pre>
                    </div>
                  ))}
                </div>

                {Number.isFinite(Number(result.tokenCountA)) &&
                  Number.isFinite(Number(result.tokenCountB)) && (
                    <p
                      style={{
                        margin: '16px 0 0',
                        color: '#718581',
                        fontSize: '13px',
                      }}
                    >
                      Token counts · Student A: {result.tokenCountA} · Student
                      B: {result.tokenCountB}
                    </p>
                  )}
              </div>
            );
          })
        ) : (
          <p>No question-wise comparison details are available for this report.</p>
        )}
      </div>
    </section>
  );
}
