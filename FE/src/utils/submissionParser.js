/**
 * Shared helpers for parsing assignment questions and formatted student submissions.
 */

const LANGUAGE_LABELS = {
  python: 'Python',
  java: 'Java',
  cpp: 'C++',
  c: 'C',
  javascript: 'JavaScript',
};

export function getLanguageName(language) {
  if (!language) return 'Programming';
  return LANGUAGE_LABELS[String(language).toLowerCase()] || 'Programming';
}

export function getWordCount(text) {
  const cleanedText = String(text || '').trim();
  if (!cleanedText) return 0;
  return cleanedText.split(/\s+/).length;
}

export function getQuestionsFromAssignment(assignment) {
  if (!assignment) return [];

  if (Array.isArray(assignment.questions) && assignment.questions.length > 0) {
    return assignment.questions;
  }

  if (assignment.question && String(assignment.question).trim() !== '') {
    return [
      {
        id: 1,
        type: assignment.type || 'text',
        language: assignment.language || null,
        question: assignment.question,
        minWords: assignment.minWords,
        maxWords: assignment.maxWords,
      },
    ];
  }

  return [];
}

export function prepareSubmission(submission, questions = []) {
  if (Array.isArray(submission?.answers) && submission.answers.length > 0) {
    return submission;
  }

  const content = submission?.content || '';
  const blocks = content.split(/(?=Question\s+\d+\s*\([^)]*\)\s*:)/i);

  let answers = blocks
    .map((block) => {
      const headingMatch = block.match(/Question\s+(\d+)\s*\(([^)]*)\)\s*:/i);
      if (!headingMatch) return null;

      const questionNumber = Number(headingMatch[1]);
      const typeText = headingMatch[2].trim().toLowerCase();

      const questionMatch = block.match(/Question\s*:\s*([\s\S]*?)(?=\n\s*Answer\s*:|$)/i);
      const answerMatch = block.match(/Answer\s*:\s*([\s\S]*)/i);

      const assignmentQuestion =
        questions.find(
          (q, index) => Number(q.questionNumber ?? q.number ?? index + 1) === questionNumber
        ) || questions[questionNumber - 1];

      const isCode =
        assignmentQuestion?.type === 'code' ||
        typeText.includes('code') ||
        typeText.includes('python') ||
        typeText.includes('java') ||
        typeText.includes('c++') ||
        typeText === 'c' ||
        typeText.includes('javascript');

      let language = assignmentQuestion?.language || '';
      if (!language && isCode) {
        if (typeText.includes('python')) language = 'python';
        else if (typeText.includes('javascript')) language = 'javascript';
        else if (typeText.includes('java')) language = 'java';
        else if (typeText.includes('c++')) language = 'cpp';
        else if (typeText === 'c') language = 'c';
      }

      return {
        questionNumber,
        questionId:
          assignmentQuestion?._id ||
          assignmentQuestion?.id ||
          String(questionNumber),
        question:
          questionMatch?.[1]?.trim() ||
          assignmentQuestion?.question ||
          assignmentQuestion?.text ||
          `Question ${questionNumber}`,
        answer: answerMatch?.[1]?.trim() || '',
        type: isCode ? 'code' : 'text',
        language,
      };
    })
    .filter(Boolean);

  // Fallback for legacy single-block submissions without Question N headings
  if (answers.length === 0 && content.trim()) {
    answers = [
      {
        questionNumber: 1,
        questionId: questions[0]?._id || questions[0]?.id || '1',
        question:
          questions[0]?.question ||
          questions[0]?.text ||
          'Full Submission Answer',
        answer: content.trim(),
        type: questions[0]?.type || 'text',
        language: questions[0]?.language || '',
      },
    ];
  }

  return {
    ...submission,
    answers,
  };
}
