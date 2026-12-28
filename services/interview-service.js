/**
 * Isolated Interview Service (Prototype Phase)
 *
 * Loads synthetic interview data from data/interview-mock.json and maintains
 * in-memory state for interview scheduling, scheduling, interviewer details,
 * and interview feedback.
 * No direct database connections or backend API assumptions are made here.
 */

const MOCK_DATA_URL = 'data/interview-mock.json';

const state = {
  initialized: false,
  interviewStatuses: [],
  feedbackRatings: [],
  interviewTypes: [],
  interviewers: [],
  interviews: [],
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeText(value) {
  return String(value ?? '').trim().toLowerCase();
}

function generateId(prefix) {
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

function generateSequentialCode(prefix, items, field) {
  const existingNumbers = items
    .map((item) => {
      const match = String(item[field] || '').match(/(\d+)$/);
      return match ? Number(match[1]) : 0;
    })
    .filter((num) => !Number.isNaN(num));
  const next = (existingNumbers.length ? Math.max(...existingNumbers) : 100) + 1;
  return `${prefix}-${String(next).padStart(3, '0')}`;
}

function ensureInitialized() {
  if (!state.initialized) {
    throw new Error('Interview service has not initialized. Call initInterviewData() first.');
  }
}

export async function initInterviewData() {
  if (state.initialized) {
    return {
      interviewStatuses: clone(state.interviewStatuses),
      feedbackRatings: clone(state.feedbackRatings),
      interviewTypes: clone(state.interviewTypes),
      interviewers: clone(state.interviewers),
    };
  }

  const response = await fetch(MOCK_DATA_URL, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Unable to load interview mock data (${response.status} ${response.statusText}).`);
  }

  const data = await response.json();
  state.interviewStatuses = Array.isArray(data.interviewStatuses)
    ? [...data.interviewStatuses]
    : ['Scheduled', 'In Progress', 'Completed', 'Cancelled', 'No Show'];
  state.feedbackRatings = Array.isArray(data.feedbackRatings)
    ? [...data.feedbackRatings]
    : [1, 2, 3, 4, 5];
  state.interviewTypes = Array.isArray(data.interviewTypes)
    ? [...data.interviewTypes]
    : ['Screening', 'Technical', 'Behavioral', 'Panel', 'Final'];
  state.interviewers = Array.isArray(data.interviewers)
    ? clone(data.interviewers)
    : [];
  state.interviews = Array.isArray(data.interviews)
    ? clone(data.interviews)
    : [];

  // Load persisted interviews from localStorage
  try {
    const stored = localStorage.getItem('hrms_interviews');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        state.interviews = parsed;
      }
    }
  } catch (e) {
    // Ignore localStorage errors (private mode, quota exceeded, etc.)
  }

  state.initialized = true;

  return {
    interviewStatuses: clone(state.interviewStatuses),
    feedbackRatings: clone(state.feedbackRatings),
    interviewTypes: clone(state.interviewTypes),
    interviewers: clone(state.interviewers),
  };
}

export function getInterviews() {
  ensureInitialized();
  return clone(state.interviews);
}

export function getInterviewers() {
  ensureInitialized();
  return clone(state.interviewers);
}

export function getInterviewStatuses() {
  ensureInitialized();
  return clone(state.interviewStatuses);
}

export function getFeedbackRatings() {
  ensureInitialized();
  return clone(state.feedbackRatings);
}

export function getInterviewTypes() {
  ensureInitialized();
  return clone(state.interviewTypes);
}

export function enrichInterview(interview) {
  ensureInitialized();
  const interviewer = state.interviewers.find((item) => item.id === interview.interviewerId);
  return {
    ...clone(interview),
    interviewerName: interviewer ? interviewer.fullName : 'Unassigned Interviewer',
  };
}

export function addInterview(payload) {
  ensureInitialized();

  const interviewer = state.interviewers.find(
    (item) => item.id === payload.interviewerId
  );
  if (!interviewer) {
    throw new Error(`Interviewer not found: ${payload.interviewerId}`);
  }

  const newInterview = {
    id: generateId('int'),
    candidateId: payload.candidateId || '',
    candidateCode: payload.candidateCode || '',
    candidateName: payload.candidateName || '',
    jobOpeningId: payload.jobOpeningId || '',
    jobTitle: payload.jobTitle || '',
    interviewType: payload.interviewType || '',
    interviewerId: payload.interviewerId,
    scheduledDateTime: payload.scheduledDateTime || '',
    durationMinutes: Number(payload.durationMinutes) || 60,
    location: payload.location || '',
    status: payload.status || 'Scheduled',
    feedbackRating: payload.feedbackRating || null,
    feedbackComments: payload.feedbackComments || '',
    createdDate: new Date().toISOString().slice(0, 10),
  };

  state.interviews.unshift(newInterview);

  // Persist to localStorage
  try {
    localStorage.setItem('hrms_interviews', JSON.stringify(state.interviews));
  } catch (e) {
    // Ignore localStorage errors (private mode, quota exceeded, etc.)
  }

  return enrichInterview(newInterview);
}

export function updateInterview(id, payload) {
  ensureInitialized();
  const index = state.interviews.findIndex((item) => item.id === id);
  if (index === -1) {
    throw new Error('Interview record not found.');
  }

  const current = state.interviews[index];
  const updated = {
    ...current,
    ...payload,
  };

  if (payload.interviewerId && payload.interviewerId !== current.interviewerId) {
    const interviewer = state.interviewers.find((item) => item.id === payload.interviewerId);
    if (!interviewer) {
      throw new Error(`Interviewer not found: ${payload.interviewerId}`);
    }
    updated.interviewerId = payload.interviewerId;
    updated.interviewerName = interviewer.fullName;
  }

  state.interviews[index] = updated;

  // Persist to localStorage
  try {
    localStorage.setItem('hrms_interviews', JSON.stringify(state.interviews));
  } catch (e) {
    // Ignore localStorage errors (private mode, quota exceeded, etc.)
  }

  return enrichInterview(updated);
}

export function deleteInterview(id) {
  ensureInitialized();
  const index = state.interviews.findIndex((item) => item.id === id);
  if (index === -1) {
    throw new Error('Interview record not found.');
  }
  state.interviews.splice(index, 1);

  // Persist to localStorage
  try {
    localStorage.setItem('hrms_interviews', JSON.stringify(state.interviews));
  } catch (e) {
    // Ignore localStorage errors (private mode, quota exceeded, etc.)
  }
}

export function getMetrics() {
  ensureInitialized();
  const interviews = state.interviews;
  const scheduled = interviews.filter((i) => i.status === 'Scheduled').length;
  const inProgress = interviews.filter((i) => i.status === 'In Progress').length;
  const completed = interviews.filter((i) => i.status === 'Completed').length;
  const cancelled = interviews.filter((i) => i.status === 'Cancelled').length;
  const noShow = interviews.filter((i) => i.status === 'No Show').length;

  return {
    total: interviews.length,
    scheduled,
    inProgress,
    completed,
    cancelled,
    noShow,
  };
}
