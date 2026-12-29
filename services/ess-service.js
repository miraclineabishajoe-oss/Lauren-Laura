/**
 * Isolated Employee Self-Service (ESS) Service (Prototype Phase)
 *
 * Loads synthetic ESS data from data/ess-mock.json and exposes read helpers
 * for the ESS dashboard: employee profile, attendance summary, leave balance,
 * documents, and quick links.
 * No direct database connections or backend API assumptions are made here.
 */

const ESS_MOCK_URL = 'data/ess-mock.json';
const ATTENDANCE_MOCK_URL = 'data/attendance-mock.json';
const LEAVE_MOCK_URL = 'data/leave-mock.json';

const state = {
  initialized: false,
  employee: null,
  attendanceSummary: null,
  leaveBalance: null,
  documents: [],
  quickLinks: [],
  attendanceRecords: [],
  leaveRequests: [],
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeText(value) {
  return String(value ?? '').trim().toLowerCase();
}

function ensureInitialized() {
  if (!state.initialized) {
    throw new Error('ESS service is not initialized. Call initEssData() first.');
  }
}

function generateId(prefix) {
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

export async function initEssData() {
  if (state.initialized) {
    return {
      employee: clone(state.employee),
      attendanceSummary: clone(state.attendanceSummary),
      leaveBalance: clone(state.leaveBalance),
      documents: clone(state.documents),
      quickLinks: clone(state.quickLinks),
      attendanceRecords: clone(state.attendanceRecords),
      leaveRequests: clone(state.leaveRequests),
    };
  }

  const response = await fetch(ESS_MOCK_URL, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Unable to load ESS mock data (${response.status} ${response.statusText}).`);
  }

  const data = await response.json();
  state.employee = data.employee ? clone(data.employee) : null;
  state.attendanceSummary = data.attendanceSummary ? clone(data.attendanceSummary) : null;
  state.leaveBalance = data.leaveBalance ? clone(data.leaveBalance) : null;
  state.documents = Array.isArray(data.documents) ? clone(data.documents) : [];
  state.quickLinks = Array.isArray(data.quickLinks) ? clone(data.quickLinks) : [];

  // Load attendance records filtered by current employee
  try {
    const attResponse = await fetch(ATTENDANCE_MOCK_URL, { cache: 'no-store' });
    if (attResponse.ok) {
      const attData = await attResponse.json();
      if (Array.isArray(attData.records) && state.employee) {
        state.attendanceRecords = clone(
          attData.records.filter(
            (rec) => normalizeText(rec.employeeCode) === normalizeText(state.employee.employeeCode)
          )
        );
      }
    }
  } catch (e) {
    // Ignore attendance load errors
  }

  // Load leave requests filtered by current employee
  try {
    const leaveResponse = await fetch(LEAVE_MOCK_URL, { cache: 'no-store' });
    if (leaveResponse.ok) {
      const leaveData = await leaveResponse.json();
      if (Array.isArray(leaveData.records) && state.employee) {
        state.leaveRequests = clone(
          leaveData.records.filter(
            (rec) => normalizeText(rec.employeeCode) === normalizeText(state.employee.employeeCode)
          )
        );
      }
    }
  } catch (e) {
    // Ignore leave load errors
  }

  // Load persisted leave requests from localStorage
  try {
    const stored = localStorage.getItem('hrms_ess_leave_requests');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        const existingIds = new Set(state.leaveRequests.map((r) => r.id));
        for (const req of parsed) {
          if (!existingIds.has(req.id)) {
            state.leaveRequests.push(req);
            existingIds.add(req.id);
          }
        }
      }
    }
  } catch (e) {
    // Ignore localStorage errors
  }

  state.initialized = true;

  return {
    employee: clone(state.employee),
    attendanceSummary: clone(state.attendanceSummary),
    leaveBalance: clone(state.leaveBalance),
    documents: clone(state.documents),
    quickLinks: clone(state.quickLinks),
    attendanceRecords: clone(state.attendanceRecords),
    leaveRequests: clone(state.leaveRequests),
  };
}

export function getEmployeeProfile() {
  ensureInitialized();
  return clone(state.employee);
}

export function getAttendanceSummary() {
  ensureInitialized();
  return clone(state.attendanceSummary);
}

export function getLeaveBalance() {
  ensureInitialized();
  return clone(state.leaveBalance);
}

export function getDocuments() {
  ensureInitialized();
  return clone(state.documents);
}

export function getQuickLinks() {
  ensureInitialized();
  return clone(state.quickLinks);
}

export function getMetrics() {
  ensureInitialized();
  const attendance = state.attendanceSummary || {};
  const balance = state.leaveBalance || {};
  const totalAllocated = Object.values(balance).reduce((sum, b) => sum + (b.allocated || 0), 0);
  const totalUsed = Object.values(balance).reduce((sum, b) => sum + (b.used || 0), 0);
  const totalPending = Object.values(balance).reduce((sum, b) => sum + (b.pending || 0), 0);
  const totalAvailable = Object.values(balance).reduce((sum, b) => sum + (b.available || 0), 0);
  return {
    totalDays: attendance.totalDays || 0,
    present: attendance.present || 0,
    absent: attendance.absent || 0,
    late: attendance.late || 0,
    halfDay: attendance.halfDay || 0,
    onLeave: attendance.onLeave || 0,
    totalAllocated,
    totalUsed,
    totalPending,
    totalAvailable,
  };
}

export function getAttendanceRecords() {
  ensureInitialized();
  return clone(state.attendanceRecords);
}

export function getLeaveRequests() {
  ensureInitialized();
  return clone(state.leaveRequests);
}

export function submitLeaveRequest(request) {
  ensureInitialized();
  const newRequest = {
    id: generateId('leave'),
    employeeCode: request.employeeCode || state.employee?.employeeCode || '',
    leaveFrom: request.leaveFrom || '',
    leaveTo: request.leaveTo || '',
    type: request.type || 'Casual',
    status: 'Pending',
    notes: request.notes || '',
    createdDate: new Date().toISOString().slice(0, 10),
  };
  state.leaveRequests.unshift(newRequest);

  // Persist to localStorage
  try {
    localStorage.setItem('hrms_ess_leave_requests', JSON.stringify(state.leaveRequests));
  } catch (e) {
    // Ignore localStorage errors (private mode, quota exceeded, etc.)
  }

  return clone(newRequest);
}
