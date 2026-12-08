const API_BASE_URL =
  (typeof window !== 'undefined' &&
    window.localStorage &&
    localStorage.getItem('veritext_api_url')) ||
  (typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.protocol === 'file:')
    ? 'http://127.0.0.1:5000/api'
    : 'https://veritext-backend-oe56.onrender.com/api');

export { API_BASE_URL };

async function requestJson(endpoint, options = {}, fallbackError = 'Request failed') {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok || !data?.success) {
    throw new Error(data?.message || `${fallbackError} (${response.status})`);
  }

  return data;
}

// =====================================
// AUTHENTICATION (INSTRUCTOR & STUDENT)
// =====================================

export async function loginInstructor({ email, password }) {
  return requestJson(
    '/instructors/login',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    },
    'Incorrect email or password.'
  );
}

export async function signupInstructor({ name, email, password }) {
  return requestJson(
    '/instructors/signup',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    },
    'Signup failed. Please try again.'
  );
}

export async function loginStudent({ email, password }) {
  return requestJson(
    '/students/login',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    },
    'Incorrect email or password.'
  );
}

export async function registerStudent({ name, studentId, email, password }) {
  return requestJson(
    '/students/register',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, studentId, email, password }),
    },
    'Registration failed. Please try again.'
  );
}

// =====================================
// ASSIGNMENTS
// =====================================

export async function getAssignments(params = {}) {
  const searchParams = new URLSearchParams();
  if (params.instructorId) searchParams.append('instructorId', params.instructorId);
  if (params.instructorEmail) searchParams.append('instructorEmail', params.instructorEmail);
  const query = searchParams.toString() ? `?${searchParams.toString()}` : '';
  const data = await requestJson(`/assignments${query}`, {}, 'Failed to fetch assignments');
  return data.assignments || [];
}

export async function getAssignmentByCode(code) {
  const cleaned = String(code || '').trim();
  if (!cleaned) return null;

  let studentToken = null;
  let currentStudent = null;
  if (typeof window !== 'undefined' && window.localStorage) {
    studentToken = localStorage.getItem('veritext_student_token');
    try {
      const raw = localStorage.getItem('veritext_current_student');
      currentStudent = raw ? JSON.parse(raw) : null;
    } catch {
      currentStudent = null;
    }
  }

  const query = new URLSearchParams();
  if (currentStudent?.email) query.set('studentEmail', currentStudent.email);
  if (currentStudent?.studentId) query.set('studentId', currentStudent.studentId);
  const qs = query.toString() ? `?${query.toString()}` : '';

  const headers = {};
  if (studentToken) {
    headers.Authorization = `Bearer ${studentToken}`;
  }

  const response = await fetch(
    `${API_BASE_URL}/assignments/code/${encodeURIComponent(cleaned)}${qs}`,
    { headers }
  );
  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (data?.alreadySubmitted || response.status === 403) {
    const err = new Error(
      data?.message || 'You have already submitted this assignment.'
    );
    err.alreadySubmitted = true;
    throw err;
  }

  if (response.status === 404 || (data && data.success === false)) {
    return null;
  }

  if (!response.ok) {
    throw new Error(data?.message || `Failed to load assignment (${response.status})`);
  }

  return data?.assignment || null;
}

export async function createAssignment(assignmentData) {
  const data = await requestJson(
    '/assignments',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(assignmentData),
    },
    'Failed to create assignment'
  );
  return data.assignment;
}

export async function updateAssignment(id, assignmentData) {
  const data = await requestJson(
    `/assignments/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(assignmentData),
    },
    'Failed to update assignment'
  );
  return data.assignment;
}

export async function deleteAssignment(id) {
  return requestJson(
    `/assignments/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    'Failed to delete assignment'
  );
}

// =====================================
// SUBMISSIONS
// =====================================

export async function getSubmissions() {
  const data = await requestJson('/submissions', {}, 'Failed to fetch submissions');
  return data.submissions || [];
}

export async function getSubmissionsByAssignment(assignmentId) {
  const data = await requestJson(
    `/submissions/assignment/${encodeURIComponent(assignmentId)}`,
    {},
    'Failed to fetch assignment submissions'
  );
  return data.submissions || [];
}

export async function createSubmission({
  assignmentId,
  studentName,
  studentId,
  studentEmail = null,
  content,
  file = null,
  token = null,
}) {
  const authToken =
    token ||
    (typeof window !== 'undefined' && localStorage.getItem('veritext_student_token')) ||
    null;

  let resolvedEmail = studentEmail;
  if (!resolvedEmail && typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = localStorage.getItem('veritext_current_student');
      const parsed = raw ? JSON.parse(raw) : null;
      resolvedEmail = parsed?.email || null;
    } catch {
      resolvedEmail = null;
    }
  }

  if (file) {
    const formData = new FormData();
    formData.append('assignmentId', assignmentId);
    formData.append('studentName', studentName);
    formData.append('studentId', studentId);
    if (resolvedEmail) formData.append('studentEmail', resolvedEmail);
    formData.append('content', content);
    formData.append('file', file);

    const headers = {};
    if (authToken) headers.Authorization = `Bearer ${authToken}`;

    return requestJson(
      '/submissions',
      {
        method: 'POST',
        headers,
        body: formData,
      },
      'Submission failed. Please try again.'
    );
  }

  const headers = { 'Content-Type': 'application/json' };
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  return requestJson(
    '/submissions',
    {
      method: 'POST',
      headers,
      body: JSON.stringify({
        assignmentId,
        studentName,
        studentId,
        studentEmail: resolvedEmail,
        content,
      }),
    },
    'Submission failed. Please try again.'
  );
}

// =====================================
// SIMILARITY REPORTS
// =====================================

export async function getSimilarityReports() {
  const data = await requestJson(
    '/similarity-reports',
    {},
    'Failed to fetch similarity reports'
  );
  return data.reports || [];
}

export async function getAssignmentSimilarityReport(assignmentId) {
  return requestJson(
    `/similarity-reports/assignment/${encodeURIComponent(assignmentId)}`,
    {},
    'Failed to fetch similarity report'
  );
}

export async function createSimilarityReport(reportPayload) {
  return requestJson(
    '/similarity-reports',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reportPayload),
    },
    'Failed to save similarity report'
  );
}
