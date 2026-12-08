import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import CodeLookupBar from '../components/student/CodeLookupBar';
import QuestionCard from '../components/student/QuestionCard';
import { useAuth } from '../context/AuthContext';
import { createSubmission, getAssignmentByCode } from '../services/api';
import {
  getLanguageName,
  getQuestionsFromAssignment,
  getWordCount,
} from '../utils/submissionParser';
import '../styles/student.css';

export default function StudentPage() {
  const navigate = useNavigate();
  const { student, studentToken, logoutStudent } = useAuth();

  const [assignmentCode, setAssignmentCode] = useState('');
  const [loadedCode, setLoadedCode] = useState('');
  const [lookupStatus, setLookupStatus] = useState('idle'); // idle | loading | found | not_found | error
  const [assignment, setAssignment] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ message: '', type: '' });

  const questions = getQuestionsFromAssignment(assignment);
  const answeredCount = answers.filter((a) => String(a || '').trim().length > 0).length;
  const codeQuestionCount = questions.filter((q) => q.type === 'code').length;
  const textQuestionCount = questions.length - codeQuestionCount;

  function handleLogout() {
    logoutStudent();
    navigate('/student-login');
  }

  function handleCodeChange(nextCode) {
    setAssignmentCode(nextCode);
    if (!nextCode.trim()) {
      setLoadedCode('');
      setAssignment(null);
      setAnswers([]);
      setLookupStatus('idle');
    }
  }

  async function handleLookup(rawCode) {
    const code = String(rawCode || '').trim().toUpperCase();
    setFeedback({ message: '', type: '' });

    if (!code) {
      setLoadedCode('');
      setAssignment(null);
      setAnswers([]);
      setLookupStatus('idle');
      return;
    }

    if (code === loadedCode && lookupStatus === 'found') {
      return;
    }

    setLookupStatus('loading');
    try {
      const found = await getAssignmentByCode(code);
      if (found) {
        const parsedQuestions = getQuestionsFromAssignment(found);
        setAssignment(found);
        setLoadedCode(code);
        setAnswers(parsedQuestions.map(() => ''));
        setLookupStatus('found');
      } else {
        setAssignment(null);
        setLoadedCode('');
        setAnswers([]);
        setLookupStatus('not_found');
      }
    } catch (error) {
      console.error('Could not fetch assignment:', error);
      setAssignment(null);
      setLoadedCode('');
      setAnswers([]);
      if (error.alreadySubmitted) {
        setLookupStatus('already_submitted');
        setFeedback({
          message:
            error.message ||
            'You have already submitted this assignment. Only one submission per student is allowed.',
          type: 'error',
        });
      } else {
        setLookupStatus('error');
        setFeedback({
          message: 'Could not connect to the server. Please try again.',
          type: 'error',
        });
      }
    }
  }

  function handleAnswerChange(index, value) {
    setAnswers((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFeedback({ message: '', type: '' });

    if (!student) {
      setFeedback({
        message: 'Your student session has expired. Please log in again.',
        type: 'error',
      });
      logoutStudent();
      navigate('/student-login');
      return;
    }

    const code = assignmentCode.trim().toUpperCase();
    if (!code) {
      setFeedback({
        message: 'Please enter your assignment code.',
        type: 'error',
      });
      return;
    }

    setSubmitting(true);
    try {
      let currentAssignment = assignment;
      if (!currentAssignment || code !== loadedCode) {
        currentAssignment = await getAssignmentByCode(code);
      }

      if (!currentAssignment) {
        setFeedback({
          message: 'Assignment not found. Please check the assignment code.',
          type: 'error',
        });
        return;
      }

      const activeQuestions = getQuestionsFromAssignment(currentAssignment);
      if (!activeQuestions.length) {
        setFeedback({
          message: 'This assignment does not contain any questions.',
          type: 'error',
        });
        return;
      }

      if (answers.length !== activeQuestions.length) {
        setFeedback({
          message: 'Please load the assignment questions again.',
          type: 'error',
        });
        return;
      }

      const combinedAnswers = [];
      for (let i = 0; i < activeQuestions.length; i++) {
        const question = activeQuestions[i];
        const answerText = String(answers[i] || '').trim();
        const type = question.type === 'code' ? 'code' : 'text';
        const language = type === 'code' ? question.language || '' : null;

        if (!answerText) {
          setFeedback({
            message: `Please answer Question ${i + 1}.`,
            type: 'error',
          });
          return;
        }

        if (type === 'text') {
          const wordCount = getWordCount(answerText);
          const maxWords = Number(question.maxWords ?? 10000);
          if (wordCount > maxWords) {
            setFeedback({
              message: `Question ${i + 1}: Maximum ${maxWords} words allowed.`,
              type: 'error',
            });
            return;
          }
        }

        if (type === 'code' && !language) {
          setFeedback({
            message: `Programming language is missing for Question ${i + 1}.`,
            type: 'error',
          });
          return;
        }

        combinedAnswers.push(
          `Question ${i + 1} (${type === 'code' ? getLanguageName(language) : 'Text'}):\n` +
            `Question: ${question.question || question.text || ''}\n` +
            `Answer:\n${answerText}`
        );
      }

      if (!currentAssignment._id) {
        setFeedback({
          message: 'Assignment ID is missing. Please reload the assignment.',
          type: 'error',
        });
        return;
      }

      await createSubmission({
        assignmentId: currentAssignment._id,
        studentName: student.name,
        studentId: student.studentId,
        studentEmail: student.email,
        content: combinedAnswers.join('\n\n'),
        token: studentToken,
      });

      logoutStudent();
      window.alert('Assignment submitted successfully! You have been logged out.');
      navigate('/');
    } catch (error) {
      console.error('Submission error:', error);
      setFeedback({
        message: error.message || 'Submission failed. Please try again.',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Navbar variant="student" onLogout={handleLogout} />

      <main className="submission-page">
        <div className="submission-container">
          <div className="submission-header">
            <span className="section-tag">STUDENT PORTAL</span>
            <h1>Submit your assignment</h1>
            <p>
              Enter your assignment code and submit your answers for similarity
              analysis.
            </p>
          </div>

          <div className="submission-card">
            <form id="submissionForm" onSubmit={handleSubmit}>
              {/* 01: STUDENT DETAILS */}
              <div className="form-section">
                <div className="form-section-title">
                  <span>01</span>
                  <div>
                    <h2>Student details</h2>
                    <p>Your account details are automatically loaded.</p>
                  </div>
                </div>

                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="studentName">Full name</label>
                    <input
                      type="text"
                      id="studentName"
                      className="student-readonly-input"
                      value={student?.name || ''}
                      autoComplete="name"
                      readOnly
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="studentId">Student ID</label>
                    <input
                      type="text"
                      id="studentId"
                      className="student-readonly-input"
                      value={student?.studentId || ''}
                      readOnly
                      required
                    />
                  </div>
                </div>
              </div>

              {/* 02: ASSIGNMENT DETAILS */}
              <div className="form-section">
                <div className="form-section-title">
                  <span>02</span>
                  <div>
                    <h2>Assignment</h2>
                    <p>Enter the assignment code provided by your instructor.</p>
                  </div>
                </div>

                <CodeLookupBar
                  code={assignmentCode}
                  onChange={handleCodeChange}
                  onLookup={handleLookup}
                  loading={lookupStatus === 'loading'}
                />

                <div id="questionsContainer" className="questions-container">
                  {lookupStatus === 'idle' && (
                    <div className="question-box">
                      <span className="question-label">ASSIGNMENT QUESTIONS</span>
                      <p>Enter your assignment code to view the questions.</p>
                    </div>
                  )}

                  {lookupStatus === 'loading' && (
                    <div className="question-box">
                      <span className="question-label">ASSIGNMENT</span>
                      <p>Loading assignment questions...</p>
                    </div>
                  )}

                  {lookupStatus === 'not_found' && (
                    <div className="question-box">
                      <span className="question-label">ASSIGNMENT</span>
                      <p className="student-error-text">Assignment not found.</p>
                      <small>
                        Please check the assignment code and try again.
                      </small>
                    </div>
                  )}

                  {lookupStatus === 'already_submitted' && (
                    <div className="question-box">
                      <span className="question-label">ALREADY SUBMITTED</span>
                      <p className="student-error-text">
                        You have already submitted this assignment.
                      </p>
                      <small>
                        Each student account can only access and submit an
                        assignment once.
                      </small>
                    </div>
                  )}

                  {lookupStatus === 'found' && assignment && (
                    <>
                      <div className="vt-loaded-banner">
                        <div>
                          <span className="vt-loaded-eyebrow">
                            ACTIVE ASSIGNMENT · {loadedCode}
                          </span>
                          <h2>{assignment.title}</h2>
                          <p>
                            Complete all questions below before submitting.
                          </p>
                        </div>

                        <div className="vt-loaded-stats">
                          <span className="vt-stat-chip">
                            {questions.length}{' '}
                            {questions.length === 1 ? 'Question' : 'Questions'}
                          </span>
                          {textQuestionCount > 0 && (
                            <span className="vt-stat-chip">
                              {textQuestionCount} Text
                            </span>
                          )}
                          {codeQuestionCount > 0 && (
                            <span className="vt-stat-chip">
                              {codeQuestionCount} Code
                            </span>
                          )}
                          <span className="vt-stat-chip progress">
                            {answeredCount}/{questions.length} Answered
                          </span>
                        </div>
                      </div>

                      {questions.length === 0 ? (
                        <div className="question-box">
                          <span className="question-label">ERROR</span>
                          <p className="student-error-text">
                            This assignment does not contain any questions.
                          </p>
                        </div>
                      ) : (
                        <div className="vt-questions-stack">
                          {questions.map((question, index) => (
                            <QuestionCard
                              key={question._id || question.id || index}
                              question={question}
                              index={index}
                              value={answers[index] || ''}
                              onChange={handleAnswerChange}
                            />
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* NOTICE */}
              <div className="submission-notice">
                <div className="notice-icon">i</div>
                <div>
                  <strong>Before you submit</strong>
                  <p>
                    Your answers will be analyzed for similarity with other
                    submissions for this assignment.
                  </p>
                </div>
              </div>

              {feedback.message && (
                <div className={`student-status-banner ${feedback.type}`}>
                  {feedback.message}
                </div>
              )}

              <div className="submit-area">
                <button
                  type="submit"
                  className="primary-btn submit-btn"
                  disabled={
                    submitting ||
                    lookupStatus !== 'found' ||
                    questions.length === 0
                  }
                >
                  {submitting ? 'Submitting...' : 'Submit Assignment'}{' '}
                  <span>→</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </>
  );
}
