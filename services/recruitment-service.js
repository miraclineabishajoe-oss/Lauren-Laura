/**
 * Isolated Recruitment Service (Prototype Phase)
 *
 * Loads synthetic sample data from data/recruitment-mock.json and maintains
 * in-memory state for Job Openings, Candidates, and Application Pipeline views.
 * No direct database connections or backend API assumptions are made here.
 */

const MOCK_DATA_URL = 'data/recruitment-mock.json';

import { convertCandidateToEmployee } from './employees-module-service.js';

const state = {
  initialized: false,
  pipelineStages: [],
  vacancyStatuses: [],
  jobOpenings: [],
  candidates: [],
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

function enrichCandidate(candidate) {
  const job = state.jobOpenings.find((item) => item.id === candidate.jobOpeningId);
  return {
    ...clone(candidate),
    jobTitle: job ? job.title : 'Unassigned Opening',
    jobCode: job ? job.code : 'N/A',
    clientName: job ? job.clientName : 'Unassigned',
  };
}

function ensureInitialized() {
  if (!state.initialized) {
    throw new Error('Recruitment service has not been initialized. Call initRecruitmentData() first.');
  }
}

export async function initRecruitmentData() {
  if (state.initialized) {
    return {
      pipelineStages: clone(state.pipelineStages),
      vacancyStatuses: clone(state.vacancyStatuses),
    };
  }

  const response = await fetch(MOCK_DATA_URL, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Unable to load recruitment mock data (${response.status} ${response.statusText}).`);
  }

  const data = await response.json();
  state.pipelineStages = Array.isArray(data.pipelineStages) ? [...data.pipelineStages] : [];
  state.vacancyStatuses = Array.isArray(data.vacancyStatuses) ? [...data.vacancyStatuses] : [];
  state.jobOpenings = Array.isArray(data.jobOpenings) ? clone(data.jobOpenings) : [];
  state.candidates = Array.isArray(data.candidates) ? clone(data.candidates) : [];
  state.initialized = true;

  return {
    pipelineStages: clone(state.pipelineStages),
    vacancyStatuses: clone(state.vacancyStatuses),
  };
}

export function getPipelineStages() {
  ensureInitialized();
  return clone(state.pipelineStages);
}

export function getVacancyStatuses() {
  ensureInitialized();
  return clone(state.vacancyStatuses);
}

export function getRecruitmentMetrics() {
  ensureInitialized();
  const activeStages = new Set(['Applied', 'Screening', 'Interview', 'Offer']);
  return {
    totalOpenings: state.jobOpenings.length,
    openVacancies: state.jobOpenings.filter((job) => job.status === 'Open').length,
    totalCandidates: state.candidates.length,
    activePipelineCount: state.candidates.filter((cand) => activeStages.has(cand.status)).length,
    hiredCount: state.candidates.filter((cand) => cand.status === 'Hired').length,
  };
}

export function getJobOpenings({ search = '', status = 'ALL' } = {}) {
  ensureInitialized();
  const query = normalizeText(search);

  return state.jobOpenings
    .filter((job) => {
      const matchesStatus = status === 'ALL' || job.status === status;
      const matchesQuery =
        !query ||
        normalizeText(job.title).includes(query) ||
        normalizeText(job.code).includes(query) ||
        normalizeText(job.department).includes(query) ||
        normalizeText(job.clientName).includes(query);
      return matchesStatus && matchesQuery;
    })
    .map((job) => ({
      ...clone(job),
      applicantCount: state.candidates.filter((cand) => cand.jobOpeningId === job.id).length,
    }));
}

export function getJobOpeningById(id) {
  ensureInitialized();
  const job = state.jobOpenings.find((item) => item.id === id);
  if (!job) return null;
  return {
    ...clone(job),
    applicantCount: state.candidates.filter((cand) => cand.jobOpeningId === job.id).length,
  };
}

export function saveJobOpening(payload) {
  ensureInitialized();
  const title = String(payload.title || '').trim();
  const department = String(payload.department || '').trim();
  const clientName = String(payload.clientName || '').trim();
  const location = String(payload.location || '').trim();
  const employmentType = String(payload.employmentType || 'Full-time').trim();
  const experienceRange = String(payload.experienceRange || '').trim();
  const status = String(payload.status || 'Open').trim();
  const openingsCount = Number(payload.openingsCount);
  const description = String(payload.description || '').trim();

  if (!title) throw new Error('Job title is required.');
  if (!department) throw new Error('Department is required.');
  if (!location) throw new Error('Location is required.');
  if (!Number.isInteger(openingsCount) || openingsCount < 1) {
    throw new Error('Vacancy count must be a whole number of at least 1.');
  }
  if (!state.vacancyStatuses.includes(status)) {
    throw new Error(`Invalid vacancy status: ${status}`);
  }

  if (payload.id) {
    const index = state.jobOpenings.findIndex((item) => item.id === payload.id);
    if (index === -1) {
      throw new Error('Job opening record not found.');
    }
    state.jobOpenings[index] = {
      ...state.jobOpenings[index],
      title,
      department,
      clientName: clientName || state.jobOpenings[index].clientName,
      location,
      employmentType,
      openingsCount,
      experienceRange: experienceRange || 'Not specified',
      status,
      description,
    };
    return getJobOpeningById(payload.id);
  }

  const newJob = {
    id: generateId('job'),
    code: generateSequentialCode('REQ-2026', state.jobOpenings, 'code'),
    title,
    department,
    clientName: clientName || 'General Client Pool',
    location,
    employmentType,
    openingsCount,
    experienceRange: experienceRange || '1 - 3 years',
    status,
    postedDate: new Date().toISOString().slice(0, 10),
    description,
  };
  state.jobOpenings.unshift(newJob);
  return getJobOpeningById(newJob.id);
}

export function getCandidates({ search = '', status = 'ALL', jobOpeningId = 'ALL' } = {}) {
  ensureInitialized();
  const query = normalizeText(search);

  return state.candidates
    .filter((candidate) => {
      const matchesStatus = status === 'ALL' || candidate.status === status;
      const matchesJob = jobOpeningId === 'ALL' || candidate.jobOpeningId === jobOpeningId;
      const matchesQuery =
        !query ||
        normalizeText(candidate.fullName).includes(query) ||
        normalizeText(candidate.email).includes(query);
      return matchesStatus && matchesJob && matchesQuery;
    })
    .map(enrichCandidate);
}

export function getCandidateById(id) {
  ensureInitialized();
  const candidate = state.candidates.find((item) => item.id === id);
  return candidate ? enrichCandidate(candidate) : null;
}

export function saveCandidate(payload) {
  ensureInitialized();
  const fullName = String(payload.fullName || '').trim();
  const email = String(payload.email || '').trim();
  const phone = String(payload.phone || '').trim();
  const location = String(payload.location || '').trim();
  const currentRole = String(payload.currentRole || '').trim();
  const experienceYears = Number(payload.experienceYears ?? 0);
  const jobOpeningId = String(payload.jobOpeningId || '').trim();
  const status = String(payload.status || 'Applied').trim();
  const source = String(payload.source || 'Portal').trim();
  const notes = String(payload.notes || '').trim();
  const skills = Array.isArray(payload.skills)
    ? payload.skills.map((s) => String(s).trim()).filter(Boolean)
    : String(payload.skills || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

  if (!fullName) throw new Error('Candidate full name is required.');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('A valid candidate email address is required.');
  }
  if (!state.jobOpenings.some((job) => job.id === jobOpeningId)) {
    throw new Error('Please select a valid job opening.');
  }
  if (!state.pipelineStages.includes(status)) {
    throw new Error(`Invalid application status: ${status}`);
  }
  if (Number.isNaN(experienceYears) || experienceYears < 0) {
    throw new Error('Experience years cannot be negative.');
  }

  const duplicateEmail = state.candidates.find(
    (item) => normalizeText(item.email) === normalizeText(email) && item.id !== payload.id
  );
  if (duplicateEmail) {
    throw new Error('Another candidate record already uses this email address.');
  }

  if (payload.id) {
    const index = state.candidates.findIndex((item) => item.id === payload.id);
    if (index === -1) {
      throw new Error('Candidate record not found.');
    }
    state.candidates[index] = {
      ...state.candidates[index],
      fullName,
      email,
      phone,
      location,
      currentRole,
      experienceYears,
      skills,
      jobOpeningId,
      status,
      source,
      notes,
    };
    return enrichCandidate(state.candidates[index]);
  }

  const newCandidate = {
    id: generateId('cand'),
    candidateCode: generateSequentialCode('CAN-2026', state.candidates, 'candidateCode'),
    fullName,
    email,
    phone,
    location,
    experienceYears,
    currentRole,
    skills,
    jobOpeningId,
    status,
    source,
    appliedDate: new Date().toISOString().slice(0, 10),
    notes,
  };
  state.candidates.unshift(newCandidate);
  return enrichCandidate(newCandidate);
}

export async function updateApplicationStatus(candidateId, newStatus, note = '', joiningDate) {
  ensureInitialized();
  if (!state.pipelineStages.includes(newStatus)) {
    throw new Error(`Invalid pipeline stage: ${newStatus}`);
  }

  const index = state.candidates.findIndex((item) => item.id === candidateId);
  if (index === -1) {
    throw new Error('Candidate record not found.');
  }

  const current = state.candidates[index];

  if (newStatus === 'Hired') {
    await convertCandidateToEmployee(candidateId, joiningDate);
  }

  state.candidates[index] = {
    ...current,
    status: newStatus,
    notes: note && note.trim() ? note.trim() : current.notes,
  };

  return enrichCandidate(state.candidates[index]);
}

export function getPipelineSummary({ search = '', jobOpeningId = 'ALL' } = {}) {
  ensureInitialized();
  const filteredCandidates = getCandidates({
    search,
    status: 'ALL',
    jobOpeningId,
  });

  return state.pipelineStages.map((stage) => ({
    stage,
    candidates: filteredCandidates.filter((cand) => cand.status === stage),
  }));
}
