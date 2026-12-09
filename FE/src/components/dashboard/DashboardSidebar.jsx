export default function DashboardSidebar({
  activePage,
  onSelectView,
  onOpenCreate,
  onLogout,
}) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">V</div>
        <div>
          <h2>VeriText</h2>
          <p>Instructor workspace</p>
        </div>
      </div>

      <div className="sidebar-label">WORKSPACE</div>

      <nav className="sidebar-nav">
        <button
          type="button"
          className={activePage === 'Overview' ? 'nav-item active' : 'nav-item'}
          onClick={() => onSelectView('Overview', 'All reports')}
        >
          <span>▦</span> Overview
        </button>

        <button
          type="button"
          className={
            activePage === 'Assignments' ? 'nav-item active' : 'nav-item'
          }
          onClick={() => onSelectView('Assignments', 'All reports')}
        >
          <span>▤</span> Assignments
        </button>

        <button
          type="button"
          className={
            activePage === 'Flagged pairs' ? 'nav-item active' : 'nav-item'
          }
          onClick={() => onSelectView('Flagged pairs', 'Flagged pairs')}
        >
          <span>⚑</span> Flagged pairs
        </button>

        <button
          type="button"
          className={
            activePage === 'Moderate (30–59%)' ? 'nav-item active' : 'nav-item'
          }
          onClick={() => onSelectView('Moderate (30–59%)', 'Moderate (30–59%)')}
        >
          <span>◷</span> Moderate (30–59%)
        </button>

        <div
          style={{
            height: '1px',
            background: '#e7eeec',
            margin: '10px 0',
          }}
        />

        <button
          type="button"
          className="nav-item"
          onClick={onOpenCreate}
        >
          <span>＋</span> Create Assignment
        </button>

        <button
          type="button"
          className="nav-item"
          onClick={onLogout}
        >
          <span>↪</span> Logout
        </button>
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-label">SYSTEM STATUS</div>
        <div className="system-status">
          <span className="status-dot" />
          <span>Dashboard connected</span>
        </div>
        <p className="sidebar-version">VeriText Workspace</p>
      </div>
    </aside>
  );
}
