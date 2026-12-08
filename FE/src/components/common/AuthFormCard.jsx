import { Link } from 'react-router-dom';
import Navbar from './Navbar';

export default function AuthFormCard({
  tag,
  title,
  subtitle,
  footerText,
  footerLinkText,
  footerLinkTo,
  children,
}) {
  return (
    <>
      <Navbar variant="auth" />

      <main className="auth-page">
        <div className="auth-container">
          <div className="auth-header">
            <span className="section-tag">{tag}</span>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>

          <div className="auth-card">
            {children}

            <div className="auth-footer">
              <p>{footerText}</p>
              <Link to={footerLinkTo}>{footerLinkText}</Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
