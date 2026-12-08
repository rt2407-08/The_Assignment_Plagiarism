import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthFormCard from '../../components/common/AuthFormCard';
import { useAuth } from '../../context/AuthContext';
import { signupInstructor } from '../../services/api';

export default function InstructorSignupPage() {
  const navigate = useNavigate();
  const { loginInstructorSession } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [status, setStatus] = useState({ message: '', type: '' });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus({ message: '', type: '' });

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName) {
      setStatus({ message: 'Please enter your full name.', type: 'error' });
      return;
    }
    if (!cleanEmail) {
      setStatus({ message: 'Please enter your email address.', type: 'error' });
      return;
    }
    if (password.length < 6) {
      setStatus({
        message: 'Password must contain at least 6 characters.',
        type: 'error',
      });
      return;
    }
    if (password !== confirmPassword) {
      setStatus({ message: 'Passwords do not match.', type: 'error' });
      return;
    }

    setSubmitting(true);
    try {
      const result = await signupInstructor({
        name: cleanName,
        email: cleanEmail,
        password,
      });
      loginInstructorSession(result.instructor, result.token);
      setStatus({
        message: 'Account created successfully! Redirecting...',
        type: 'success',
      });
      setTimeout(() => {
        navigate('/dashboard');
      }, 500);
    } catch (error) {
      setStatus({
        message: error.message || 'Signup failed. Please try again.',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthFormCard
      tag="INSTRUCTOR PORTAL"
      title="Create your account"
      subtitle="Set up your instructor account to start managing assignments."
      footerText="Already have an account?"
      footerLinkText="Log in"
      footerLinkTo="/login"
    >
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="signupName">Full name</label>
          <input
            type="text"
            id="signupName"
            placeholder="e.g. Aarti Thakur"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="signupEmail">Email address</label>
          <input
            type="email"
            id="signupEmail"
            placeholder="instructor@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="signupPassword">Password</label>
          <input
            type="password"
            id="signupPassword"
            placeholder="Create a password"
            minLength={6}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="confirmPassword">Confirm password</label>
          <input
            type="password"
            id="confirmPassword"
            placeholder="Enter password again"
            minLength={6}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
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
          {submitting ? 'Creating account...' : 'Create account'} <span>→</span>
        </button>
      </form>
    </AuthFormCard>
  );
}
