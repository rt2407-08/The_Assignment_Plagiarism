const Submission = require("../models/Submission");
const Student = require("../models/Student");

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Checks whether a student (by email or studentId) has already submitted
 * a response for the given assignment.
 */
async function findExistingStudentSubmission({
  assignmentId,
  studentEmail,
  studentId
}) {
  const cleanEmail =
    typeof studentEmail === "string" ? studentEmail.trim().toLowerCase() : "";
  let cleanStudentId =
    typeof studentId === "string" ? studentId.trim() : "";

  if (cleanEmail && !cleanStudentId) {
    const studentDoc = await Student.findOne({ email: cleanEmail }).select(
      "studentId"
    );
    if (studentDoc && studentDoc.studentId) {
      cleanStudentId = String(studentDoc.studentId).trim();
    }
  }

  const orConditions = [];
  if (cleanEmail) {
    orConditions.push({ studentEmail: cleanEmail });
  }
  if (cleanStudentId) {
    orConditions.push({
      studentId: new RegExp(`^${escapeRegex(cleanStudentId)}$`, "i")
    });
  }

  if (orConditions.length === 0) {
    return null;
  }

  return Submission.findOne({
    assignmentId,
    $or: orConditions
  });
}

module.exports = {
  findExistingStudentSubmission
};
