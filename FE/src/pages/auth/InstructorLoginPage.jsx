import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthFormCard from '../../components/common/AuthFormCard';
import { useAuth } from '../../context/AuthContext';
import { loginInstructor } from '../../services/api';

export default function InstructorLoginPage() {
  const navigate = useNavigate();
  const { loginInstructorSession } = useAuth();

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
      const result = await loginInstructor({ email: cleanEmail, password });
      loginInstructorSession(result.instructor, result.token);
      setStatus({ message: 'Login successful! Redirecting...', type: 'success' });
      setTimeout(() => {
        navigate('/dashboard');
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
      tag="INSTRUCTOR PORTAL"
      title="Welcome back"
      subtitle="Log in to manage your assignments and review similarity results."
      footerText="Don't have an instructor account?"
      footerLinkText="Create account"
      footerLinkTo="/signup"
    >
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="loginEmail">Email address</label>
          <input
            type="email"
            id="loginEmail"
            placeholder="instructor@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="loginPassword">Password</label>
          <input
            type="password"
            id="loginPassword"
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
