import { Link } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';

export default function Navbar({
  variant = 'auth',
  onLogout = null,
  rightActions = null,
}) {
  return (
    <header className="navbar">
      <div className="nav-container">
        <Link to="/" className="logo">
          <span className="logo-icon">✓</span>
          <span>
            Veri<span className="logo-blue">Text</span>
          </span>
        </Link>

        {variant === 'landing' && (
          <>
            <nav className="nav-links">
              <a href="#how-it-works">Process</a>
              <a href="#features">Solutions</a>
              <a href="#about">About Us</a>
            </nav>

            <div className="nav-actions">
              <ThemeToggle />
              <Link to="/login" className="login-btn">
                Instructor Login
              </Link>
              <Link to="/student-login" className="nav-cta">
                Student Portal
              </Link>
            </div>
          </>
        )}

        {variant === 'auth' && (
          <div className="nav-actions">
            <nav className="nav-links">
              <Link to="/">Home</Link>
            </nav>
            <ThemeToggle />
          </div>
        )}

        {variant === 'student' && (
          <div className="nav-actions">
            <ThemeToggle />
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="login-btn"
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  font: 'inherit',
                }}
              >
                Logout
              </button>
            )}
            <Link to="/student" className="nav-cta">
              Student Portal
            </Link>
          </div>
        )}

        {variant === 'custom' && rightActions}
      </div>
    </header>
  );
}
