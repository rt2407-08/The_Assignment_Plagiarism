import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthFormCard from '../../components/common/AuthFormCard';
import { useAuth } from '../../context/AuthContext';
import { loginStudent } from '../../services/api';

export default function StudentLoginPage() {
  const navigate = useNavigate();
  const { loginStudentSession } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState({ message: '', type: '' });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus({ message: '', type: '' });

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setStatus({ message: 'Please enter your email.', type: 'error' });
      return;
    }
    if (!password) {
      setStatus({ message: 'Please enter your password.', type: 'error' });
      return;
    }

    setSubmitting(true);
    try {
      const data = await loginStudent({ email: cleanEmail, password });
      loginStudentSession(data.student, data.token);
      setStatus({ message: 'Login successful! Redirecting...', type: 'success' });
      setTimeout(() => {
        navigate('/student');
      }, 400);
    } catch (error) {
      setStatus({
        message: error.message || 'Incorrect email or password.',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthFormCard
      tag="STUDENT PORTAL"
      title="Welcome back"
      subtitle="Log in to submit your assignments through VeriText."
      footerText="Don't have a student account?"
      footerLinkText="Create account"
      footerLinkTo="/student-signup"
    >
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="studentLoginEmail">Email address</label>
          <input
            type="email"
            id="studentLoginEmail"
            placeholder="student@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="studentLoginPassword">Password</label>
          <input
            type="password"
            id="studentLoginPassword"
            placeholder="Enter your password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <div
          className={`auth-message ${status.type}`.trim()}
          aria-live="polite"
        >
          {status.message}
        </div>

        <button
          type="submit"
          className="primary-btn auth-submit"
          disabled={submitting}
        >
          {submitting ? 'Logging in...' : 'Log in'} <span>→</span>
        </button>
      </form>
    </AuthFormCard>
  );
}
