import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthFormCard from '../../components/common/AuthFormCard';
import { registerStudent } from '../../services/api';

export default function StudentSignupPage() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [status, setStatus] = useState({ message: '', type: '' });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus({ message: '', type: '' });

    const cleanName = name.trim();
    const cleanStudentId = studentId.trim().toUpperCase();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName) {
      setStatus({ message: 'Please enter your full name.', type: 'error' });
      return;
    }
    if (!cleanStudentId) {
      setStatus({ message: 'Please enter your student ID.', type: 'error' });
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
      await registerStudent({
        name: cleanName,
        studentId: cleanStudentId,
        email: cleanEmail,
        password,
      });
      setStatus({
        message: 'Account created successfully! Redirecting...',
        type: 'success',
      });
      setTimeout(() => {
        navigate('/student-login');
      }, 600);
    } catch (error) {
      setStatus({
        message: error.message || 'Registration failed. Please try again.',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthFormCard
      tag="STUDENT PORTAL"
      title="Create your account"
      subtitle="Create your student account to submit assignments and view your submissions."
      footerText="Already have a student account?"
      footerLinkText="Log in"
      footerLinkTo="/student-login"
    >
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="studentSignupName">Full name</label>
          <input
            type="text"
            id="studentSignupName"
            placeholder="e.g. Aarti Thakur"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="studentSignupId">Student ID</label>
          <input
            type="text"
            id="studentSignupId"
            placeholder="e.g. CSE202601"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="studentSignupEmail">Email address</label>
          <input
            type="email"
            id="studentSignupEmail"
            placeholder="student@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="studentSignupPassword">Password</label>
          <input
            type="password"
            id="studentSignupPassword"
            placeholder="Create a password"
            minLength={6}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="studentConfirmPassword">Confirm password</label>
          <input
            type="password"
            id="studentConfirmPassword"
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
