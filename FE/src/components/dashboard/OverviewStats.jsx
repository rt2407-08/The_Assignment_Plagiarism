export default function OverviewStats({
  assignmentCount,
  submissionCount,
  flaggedCount,
  averageSimilarity,
}) {
  return (
    <div className="stats-grid">
      <div className="stat-card">
        <div className="stat-heading">
          <span>Total assignments</span>
          <span className="stat-icon">▤</span>
        </div>
        <h3>{assignmentCount}</h3>
        <p>Your created assignments</p>
      </div>

      <div className="stat-card">
        <div className="stat-heading">
          <span>Total submissions</span>
          <span className="stat-icon">⇧</span>
        </div>
        <h3>{submissionCount}</h3>
        <p>Submissions to your assignments</p>
      </div>

      <div className="stat-card">
        <div className="stat-heading">
          <span>Flagged reports</span>
          <span className="stat-icon warning">⚑</span>
        </div>
        <h3>{flaggedCount}</h3>
        <p>Pairs with similarity ≥ 60%</p>
      </div>

      <div className="stat-card">
        <div className="stat-heading">
          <span>Average similarity</span>
          <span className="stat-icon">％</span>
        </div>
        <h3>{averageSimilarity}%</h3>
        <p>Across calculated submission pairs</p>
      </div>
    </div>
  );
}
