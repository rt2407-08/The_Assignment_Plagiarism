import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import DashboardSidebar from '../components/dashboard/DashboardSidebar';
import OverviewStats from '../components/dashboard/OverviewStats';
import ReportsTable from '../components/dashboard/ReportsTable';
import ReportDetailView from '../components/dashboard/ReportDetailView';
import AssignmentsView from '../components/dashboard/AssignmentsView';
import CreateAssignmentModal from '../components/instructor/CreateAssignmentModal';
import SuccessModal from '../components/instructor/SuccessModal';
import ThemeToggle from '../components/common/ThemeToggle';
import { useAuth } from '../context/AuthContext';
import {
  createAssignment,
  deleteAssignment,
  getAssignments,
  getSubmissions,
} from '../services/api';
import { compareAllSubmissions } from '../utils/similarity';
import { prepareSubmission } from '../utils/submissionParser';
import '../styles/dashboard.css';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const codeFromUrl = searchParams.get('code') || '';
  const { instructor, logoutInstructor } = useAuth();

  const [assignments, setAssignments] = useState([]);
  const [allSubmissions, setAllSubmissions] = useState([]);

  const [threshold, setThreshold] = useState(0);
  const [search, setSearch] = useState('');
  const [selectedAssignmentId, setSelectedAssignmentId] = useState('all');
  const [activeTab, setActiveTab] = useState('All reports');
  const [activePage, setActivePage] = useState('Overview');
  const [selectedReport, setSelectedReport] = useState(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [createdCode, setCreatedCode] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const instructorName = instructor?.name || 'Instructor';
  const instructorEmail = (instructor?.email || '').trim().toLowerCase();
  const instructorId = String(instructor?.id || instructor?._id || '');
  const avatarLetter = (instructorName.charAt(0) || 'I').toUpperCase();

  function handleLogout() {
    logoutInstructor();
    navigate('/');
  }

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const params = {};
      if (instructorId && instructorId !== 'undefined') {
        params.instructorId = instructorId;
      }
      if (instructorEmail) {
        params.instructorEmail = instructorEmail;
      }

      const [assignmentData, submissionData] = await Promise.all([
        getAssignments(params),
        getSubmissions(),
      ]);

      const rawAssignments = Array.isArray(assignmentData)
        ? assignmentData
        : assignmentData?.assignments || [];

      const filteredAssignments =
        instructorId || instructorEmail
          ? rawAssignments.filter((a) => {
              const aId = String(a.instructorId?._id || a.instructorId || '');
              const idMatch = aId && instructorId && aId === instructorId;
              const aEmail = (a.instructorEmail || '').trim().toLowerCase();
              const emailMatch =
                aEmail && instructorEmail && aEmail === instructorEmail;
              return Boolean(idMatch || emailMatch);
            })
          : rawAssignments;

      setAssignments(filteredAssignments);
      setAllSubmissions(
        Array.isArray(submissionData)
          ? submissionData
          : submissionData?.submissions || []
      );

      if (codeFromUrl) {
        const match = filteredAssignments.find(
          (a) =>
            String(a.assignmentCode || a.code || '').toUpperCase() ===
            codeFromUrl.toUpperCase()
        );
        if (match) {
          setSelectedAssignmentId(String(match._id || match.id || 'all'));
        }
      }
    } catch (err) {
      console.error('Dashboard loading failed:', err);
      setError(
        'Could not load dashboard data. Check that the backend is running.'
      );
    } finally {
      setLoading(false);
    }
  }, [instructorId, instructorEmail, codeFromUrl]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Only count submissions belonging to this instructor's assignments
  const instructorSubmissions = useMemo(() => {
    const ownedIds = new Set(
      assignments.map((a) => String(a._id || a.id || ''))
    );
    return allSubmissions.filter((submission) => {
      const subAssignmentId = String(
        submission.assignmentId?._id || submission.assignmentId || ''
      );
      return ownedIds.has(subAssignmentId);
    });
  }, [assignments, allSubmissions]);

  const calculatedPairs = useMemo(() => {
    const pairs = [];

    assignments.forEach((assignment) => {
      const assignmentId = String(assignment._id || assignment.id || '');

      const assignmentSubmissions = instructorSubmissions
        .filter((submission) => {
          const submissionAssignmentId = String(
            submission.assignmentId?._id || submission.assignmentId || ''
          );
          return submissionAssignmentId === assignmentId;
        })
        .map((submission, index) => ({
          ...prepareSubmission(submission, assignment.questions || []),
          submissionIndex: index,
        }));

      if (assignmentSubmissions.length < 2) return;

      const results = compareAllSubmissions(assignmentSubmissions);

      results.forEach((result, index) => {
        const percentage = Number.isFinite(Number(result.percentage))
          ? Number(result.percentage)
          : Math.round(Number(result.similarity || 0) * 100);

        const submissionA = Number.isInteger(result.submissionIndexA)
          ? assignmentSubmissions[result.submissionIndexA] || null
          : null;
        const submissionB = Number.isInteger(result.submissionIndexB)
          ? assignmentSubmissions[result.submissionIndexB] || null
          : null;

        pairs.push({
          ...result,
          studentA: submissionA?.studentName ?? result.studentA,
          studentB: submissionB?.studentName ?? result.studentB,
          studentIdA: submissionA?.studentId ?? result.studentIdA,
          studentIdB: submissionB?.studentId ?? result.studentIdB,
          pairKey: `${assignmentId}-${
            submissionA?._id ||
            submissionA?.id ||
            result.submissionIndexA ||
            result.studentIdA ||
            result.studentA
          }-${
            submissionB?._id ||
            submissionB?.id ||
            result.submissionIndexB ||
            result.studentIdB ||
            result.studentB
          }-${index}`,
          assignmentId,
          assignmentTitle: assignment.title || 'Untitled assignment',
          similarity: percentage,
          submissionA,
          submissionB,
          submittedAt:
            submissionA?.submittedAt ||
            submissionA?.createdAt ||
            submissionB?.submittedAt ||
            submissionB?.createdAt ||
            null,
        });
      });
    });

    return pairs.sort((a, b) => b.similarity - a.similarity);
  }, [assignments, instructorSubmissions]);

  const dashboardReports = useMemo(
    () =>
      calculatedPairs.map((pair) => ({
        ...pair,
        studentName: `${pair.studentA || 'Unknown student'} vs ${pair.studentB || 'Unknown student'}`,
        studentId: `${pair.studentIdA || 'N/A'} / ${pair.studentIdB || 'N/A'}`,
        assignmentName: pair.assignmentTitle,
        _id: pair.pairKey,
        createdAt: pair.submittedAt,
      })),
    [calculatedPairs]
  );

  const filteredReports = useMemo(() => {
    const searchText = search.toLowerCase();
    return dashboardReports.filter((report) => {
      const matchesAssignment =
        selectedAssignmentId === 'all' ||
        report.assignmentId === selectedAssignmentId;
      const matchesThreshold = report.similarity >= threshold;
      const matchesSearch =
        report.studentName.toLowerCase().includes(searchText) ||
        report.studentId.toLowerCase().includes(searchText) ||
        report.assignmentName.toLowerCase().includes(searchText) ||
        String(report._id || '').toLowerCase().includes(searchText);

      const matchesTab =
        activeTab === 'All reports' ||
        (activeTab === 'Flagged pairs' && report.similarity >= 60) ||
        (activeTab === 'Moderate (30–59%)' &&
          report.similarity >= 30 &&
          report.similarity < 60);

      return matchesAssignment && matchesThreshold && matchesSearch && matchesTab;
    });
  }, [
    dashboardReports,
    selectedAssignmentId,
    threshold,
    search,
    activeTab,
  ]);

  const flaggedCount = dashboardReports.filter(
    (report) => report.similarity >= 60
  ).length;

  const reviewCount = dashboardReports.filter(
    (report) => report.similarity >= 30 && report.similarity < 60
  ).length;

  const averageSimilarity = dashboardReports.length
    ? Math.round(
        dashboardReports.reduce((total, report) => total + report.similarity, 0) /
          dashboardReports.length
      )
    : 0;

  async function handleDeleteAssignment(idOrCode, title = 'this assignment') {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${title}"?\n\nThis will also remove all student submissions for this assignment.`
    );
    if (!confirmed) return;

    try {
      await deleteAssignment(idOrCode);
      if (selectedAssignmentId === idOrCode) {
        setSelectedAssignmentId('all');
      }
      await loadDashboard();
    } catch (err) {
      console.error('Error deleting assignment:', err);
      window.alert(err.message || 'Failed to delete assignment.');
    }
  }

  return (
    <div className="dashboard-shell">
      <div className="app-shell">
        <DashboardSidebar
          activePage={activePage}
          onSelectView={(page, tab) => {
            setActivePage(page);
            setActiveTab(tab);
          }}
          onOpenCreate={() => setCreateOpen(true)}
          onLogout={handleLogout}
        />

        <main className="main-content">
          <header className="topbar">
            <div>
              <p className="breadcrumb">Workspace / {activePage}</p>
              <h1>Instructor dashboard</h1>
            </div>

            <div className="dash-topbar-right">
              <ThemeToggle />

              <div
                className="profile"
                onClick={() => setShowProfileMenu((prev) => !prev)}
                title={instructorName}
              >
              <div className="profile-avatar">{avatarLetter}</div>
              <div>
                <strong>{instructorName}</strong>
                <p>{instructorEmail || 'Assignment reviewer'}</p>
              </div>

              {showProfileMenu && (
                <div
                  className="profile-dropdown"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="profile-dropdown-name">{instructorName}</div>
                  {instructorEmail && (
                    <div className="profile-dropdown-email">
                      {instructorEmail}
                    </div>
                  )}
                  <span className="profile-dropdown-role">Instructor</span>
                  <div className="profile-dropdown-divider" />
                  <button
                    type="button"
                    className="profile-dropdown-logout"
                    onClick={handleLogout}
                  >
                    Log out
                  </button>
                </div>
              )}
              </div>
            </div>
          </header>

          <section className="page-content">
            <div className="welcome-row">
              <div>
                <h2>{activePage}</h2>
                <p>
                  Create assignments, monitor submissions, and review similarity
                  reports in one workspace.
                </p>
              </div>

              <div className="dash-welcome-actions">
                <button
                  type="button"
                  className="dash-btn-primary"
                  onClick={() => setCreateOpen(true)}
                >
                  + Create Assignment
                </button>
                <button
                  type="button"
                  className="refresh-button"
                  onClick={loadDashboard}
                >
                  ↻ Refresh data
                </button>
              </div>
            </div>

            {error && (
              <div className="error-message">
                {error}
                <p>Make sure your Express server is running on port 5000.</p>
              </div>
            )}

            {loading ? (
              <div className="loading-message">Loading your dashboard...</div>
            ) : (
              <>
                <OverviewStats
                  assignmentCount={assignments.length}
                  submissionCount={instructorSubmissions.length}
                  flaggedCount={flaggedCount}
                  averageSimilarity={averageSimilarity}
                />

                {activePage === 'Assignments' ? (
                  <AssignmentsView
                    assignments={assignments}
                    submissions={instructorSubmissions}
                    onCreateClick={() => setCreateOpen(true)}
                    onViewAssignmentReports={(assignmentId) => {
                      setSelectedAssignmentId(assignmentId);
                      setActiveTab('All reports');
                      setActivePage('Overview');
                    }}
                    onDeleteAssignment={handleDeleteAssignment}
                  />
                ) : activePage === 'Report Details' && selectedReport ? (
                  <ReportDetailView
                    report={selectedReport}
                    onBack={() => setActivePage('Overview')}
                  />
                ) : (
                  <ReportsTable
                    assignments={assignments}
                    selectedAssignmentId={selectedAssignmentId}
                    onAssignmentFilterChange={setSelectedAssignmentId}
                    totalCount={dashboardReports.length}
                    filteredReports={filteredReports}
                    search={search}
                    onSearchChange={setSearch}
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                    flaggedCount={flaggedCount}
                    reviewCount={reviewCount}
                    threshold={threshold}
                    onThresholdChange={setThreshold}
                    onSelectReport={(report) => {
                      setSelectedReport(report);
                      setActivePage('Report Details');
                    }}
                  />
                )}

                <p className="dashboard-note">
                  Similarity scores are calculated from submitted answers. A
                  high similarity score is a review signal, not proof of
                  plagiarism.
                </p>
              </>
            )}
          </section>
        </main>
      </div>

      <CreateAssignmentModal
        isOpen={createOpen}
        instructor={instructor}
        onClose={() => setCreateOpen(false)}
        createAssignmentFn={createAssignment}
        onCreated={async (code) => {
          setCreateOpen(false);
          setCreatedCode(code);
          await loadDashboard();
        }}
      />

      <SuccessModal code={createdCode} onClose={() => setCreatedCode('')} />
    </div>
  );
}
