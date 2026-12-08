import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

function readJsonStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [instructor, setInstructor] = useState(() => {
    if (localStorage.getItem('veritext_logged_in') !== 'true') return null;
    return readJsonStorage('veritext_current_user');
  });

  const [instructorToken, setInstructorToken] = useState(
    () => localStorage.getItem('veritext_token') || null
  );

  const [student, setStudent] = useState(() => {
    if (localStorage.getItem('veritext_student_logged_in') !== 'true') return null;
    return readJsonStorage('veritext_current_student');
  });

  const [studentToken, setStudentToken] = useState(
    () => localStorage.getItem('veritext_student_token') || null
  );

  function loginInstructorSession(instructorData, token) {
    localStorage.setItem('veritext_logged_in', 'true');
    if (token) {
      localStorage.setItem('veritext_token', token);
      setInstructorToken(token);
    }
    localStorage.setItem('veritext_current_user', JSON.stringify(instructorData));
    setInstructor(instructorData);
  }

  function logoutInstructor() {
    localStorage.removeItem('veritext_logged_in');
    localStorage.removeItem('veritext_token');
    localStorage.removeItem('veritext_current_user');
    localStorage.removeItem('veritext_current_instructor');
    setInstructor(null);
    setInstructorToken(null);
  }

  function loginStudentSession(studentData, token) {
    const normalizedStudent = {
      id: studentData.id,
      name: studentData.name,
      studentId: studentData.studentId,
      email: studentData.email,
      role: 'student',
    };

    localStorage.setItem('veritext_student_logged_in', 'true');
    if (token) {
      localStorage.setItem('veritext_student_token', token);
      setStudentToken(token);
    }
    localStorage.setItem('veritext_current_student', JSON.stringify(normalizedStudent));
    setStudent(normalizedStudent);
  }

  function logoutStudent() {
    localStorage.removeItem('veritext_student_logged_in');
    localStorage.removeItem('veritext_student_token');
    localStorage.removeItem('veritext_current_student');
    setStudent(null);
    setStudentToken(null);
  }

  const value = {
    instructor,
    instructorToken,
    isInstructorAuthenticated: Boolean(
      instructor && localStorage.getItem('veritext_logged_in') === 'true'
    ),
    loginInstructorSession,
    logoutInstructor,

    student,
    studentToken,
    isStudentAuthenticated: Boolean(
      student && localStorage.getItem('veritext_student_logged_in') === 'true'
    ),
    loginStudentSession,
    logoutStudent,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
