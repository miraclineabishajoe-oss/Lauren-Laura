/**
 * Isolated Leave Management Service (Prototype Phase)
 *
 * Loads synthetic leave records from data/leave-mock.json and reads
 * employee reference data from data/employees-mock.json (read-only).
 * Exposes read helpers for the Leave Management page: dashboard metrics,
 * leave records, leave types, per-employee balances and pending approvals.
 * Also provides management actions: apply/edit/cancel leave requests,
 * add/edit/deactivate leave types, and CSV import of validated rows.
 */

const LEAVE_MOCK_URL = 'data/leave-mock.json';
const EMPLOYEES_MOCK_URL = 'data/employees-mock.json';

const state = {
  initialized: false,
  referenceDate: null,
  statuses: [],
  records: [],
  employees: [],
  departments: [],
  leaveTypes: [],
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

function ensureInitialized() {
  if (!state.initialized) {
    throw new Error('Leave service is not initialized. Call initLeaveData() first.');
  }
}

function isValidIsoDate(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export async function initLeaveData() {
  if (state.initialized) {
    return {
      referenceDate: state.referenceDate || new Date().toISOString().slice(0, 10),
      statuses: clone(state.statuses),
    };
  }

  const leaveResponse = await fetch(LEAVE_MOCK_URL, { cache: 'no-store' });
  if (!leaveResponse.ok) {
    throw new Error(
      `Unable to load leave mock data (${leaveResponse.status} ${leaveResponse.statusText}).`
    );
  }
  const leaveData = await leaveResponse.json();
  state.referenceDate = leaveData.referenceDate || new Date().toISOString().slice(0, 10);
  state.records = Array.isArray(leaveData.records) ? clone(leaveData.records) : [];
  state.statuses = Array.isArray(leaveData.statuses)
    ? [...leaveData.statuses]
    : ['Pending', 'Approved', 'Rejected'];

  const employeeResponse = await fetch(EMPLOYEES_MOCK_URL, { cache: 'no-store' });
  if (!employeeResponse.ok) {
    throw new Error(
      `Unable to load employee reference data (${employeeResponse.status} ${employeeResponse.statusText}).`
    );
  }
  const employeeData = await employeeResponse.json();
  state.employees = Array.isArray(employeeData.employees) ? clone(employeeData.employees) : [];
  state.departments = Array.isArray(employeeData.departments) ? clone(employeeData.departments) : [];

  // Derive leave types from the distinct record types with default allocation days.
  const typeSet = [...new Set(state.records.map((rec) => rec.type).filter(Boolean))];
  const defaultAllocations = { Casual: 12, Sick: 5, Maternity: 60 };
  state.leaveTypes = typeSet.map((name) => ({
    id: generateId('lt'),
    name,
    allocationDays: defaultAllocations[name] || 10,
    active: true,
  }));

  state.initialized = true;
  return { referenceDate: state.referenceDate, statuses: clone(state.statuses) };
}

export function getStatuses() {
  ensureInitialized();
  return clone(state.statuses);
}

export function getRecords() {
  ensureInitialized();
  return clone(
    state.records.map((rec) => ({
      ...clone(rec),
      employeeName: state.employees.find(
        (emp) => normalizeText(emp.employeeCode) === normalizeText(rec.employeeCode)
      )?.fullName || rec.employeeCode,
      departmentName: state.employees.find(
        (emp) => normalizeText(emp.employeeCode) === normalizeText(rec.employeeCode)
      )?.departmentName || 'Unassigned',
    }))
  );
}

export function getMetrics() {
  ensureInitialized();
  const records = state.records;
  const pending = records.filter((rec) => rec.status === 'Pending').length;
  const approved = records.filter((rec) => rec.status === 'Approved').length;
  const rejected = records.filter((rec) => rec.status === 'Rejected').length;
  return {
    totalLeaves: records.length,
    pendingApprovals: pending,
    approvedLeaves: approved,
    rejectedLeaves: rejected,
  };
}

export function getLeaveTypes() {
  ensureInitialized();
  return clone(state.leaveTypes);
}

export function getBalances() {
  ensureInitialized();
  const byEmployee = {};
  state.records.forEach((rec) => {
    if (!byEmployee[rec.employeeCode]) {
      byEmployee[rec.employeeCode] = { employeeCode: rec.employeeCode, totalLeaves: 0, approvedLeaves: 0, pendingLeaves: 0 };
    }
    byEmployee[rec.employeeCode].totalLeaves += 1;
    if (rec.status === 'Approved') {
      byEmployee[rec.employeeCode].approvedLeaves += 1;
    } else if (rec.status === 'Pending') {
      byEmployee[rec.employeeCode].pendingLeaves += 1;
    }
  });
  return Object.values(byEmployee).sort((a, b) => a.employeeCode.localeCompare(b.employeeCode));
}

export function getPendingApprovals() {
  ensureInitialized();
  return clone(
    state.records
      .filter((rec) => rec.status === 'Pending')
      .map((rec) => ({ ...clone(rec), employeeName: state.employees.find(
        (emp) => normalizeText(emp.employeeCode) === normalizeText(rec.employeeCode)
      )?.fullName || rec.employeeCode }))
  );
}

export function addLeaveType(payload) {
  ensureInitialized();
  const name = String(payload.name || '').trim();
  const allocationDays = Number(payload.allocationDays);
  if (!name) throw new Error('Leave type name is required.');
  if (!Number.isInteger(allocationDays) || allocationDays < 1) {
    throw new Error('Allocation days must be a whole number of at least 1.');
  }
  if (state.leaveTypes.some((lt) => lt.name.toLowerCase() === normalizeText(name))) {
    throw new Error(`Leave type "${name}" already exists.`);
  }
  const newType = { id: generateId('lt'), name, allocationDays, active: true };
  state.leaveTypes.push(newType);
  return clone(newType);
}

export function updateLeaveType(id, payload) {
  ensureInitialized();
  const index = state.leaveTypes.findIndex((lt) => lt.id === id);
  if (index === -1) throw new Error('Leave type not found.');
  const name = String(payload.name || '').trim();
  const allocationDays = Number(payload.allocationDays);
  if (!name) throw new Error('Leave type name is required.');
  if (!Number.isInteger(allocationDays) || allocationDays < 1) {
    throw new Error('Allocation days must be a whole number of at least 1.');
  }
  if (state.leaveTypes.some((lt) => lt.id !== id && lt.name.toLowerCase() === normalizeText(name))) {
    throw new Error(`Leave type "${name}" already exists.`);
  }
  state.leaveTypes[index] = { ...state.leaveTypes[index], name, allocationDays };
  return clone(state.leaveTypes[index]);
}

export function toggleLeaveTypeActive(id) {
  ensureInitialized();
  const index = state.leaveTypes.findIndex((lt) => lt.id === id);
  if (index === -1) throw new Error('Leave type not found.');
  state.leaveTypes[index] = { ...state.leaveTypes[index], active: !state.leaveTypes[index].active };
  return clone(state.leaveTypes[index]);
}

function hasOverlap(employeeCode, start, end, excludeId) {
  return state.records.some((rec) => {
    if (rec.employeeCode !== employeeCode) return false;
    if (excludeId && rec.id === excludeId) return false;
    if (!isValidIsoDate(rec.leaveFrom) || !isValidIsoDate(rec.leaveTo)) return false;
    return rec.leaveFrom <= end && rec.leaveTo >= start;
  });
}

function validateDateRange(start, end) {
  if (!isValidIsoDate(start) || !isValidIsoDate(end)) {
    throw new Error('Leave dates must be valid YYYY-MM-DD.');
  }
  if (start > end) {
    throw new Error('Leave start date must be before or equal to end date.');
  }
}

function validateEmployeeCode(employeeCode) {
  if (!state.employees.some((emp) => normalizeText(emp.employeeCode) === normalizeText(employeeCode))) {
    throw new Error(`Unknown employee code "${employeeCode}".`);
  }
}

function validateLeaveTypeName(type) {
  if (!state.leaveTypes.some((lt) => lt.name === type && lt.active)) {
    throw new Error(`Unknown or inactive leave type "${type}".`);
  }
}

export function addLeaveRequest(payload) {
  ensureInitialized();
  const employeeCode = String(payload.employeeCode || '').trim();
  const type = String(payload.type || '').trim();
  const start = String(payload.start || '').trim();
  const end = String(payload.end || '').trim();
  const halfDay = Boolean(payload.halfDay);
  const reason = String(payload.reason || '').trim();

  if (!employeeCode) throw new Error('Employee is required.');
  validateEmployeeCode(employeeCode);
  if (!type) throw new Error('Leave type is required.');
  validateLeaveTypeName(type);
  if (!start || !end) throw new Error('Start and end dates are required.');
  if (halfDay && start !== end) {
    throw new Error('Half day requests must have the same start and end date.');
  }
  validateDateRange(start, end);
  if (hasOverlap(employeeCode, start, end)) {
    throw new Error('This request overlaps with an existing leave request for the employee.');
  }

  const newRecord = {
    id: generateId('leave'),
    employeeCode,
    leaveFrom: halfDay ? start : start,
    leaveTo: halfDay ? start : end,
    type,
    status: 'Pending',
    notes: reason,
  };
  state.records.unshift(newRecord);
  return getRecords().find((rec) => rec.id === newRecord.id) || null;
}

export function updateLeaveRequest(id, payload) {
  ensureInitialized();
  const index = state.records.findIndex((rec) => rec.id === id);
  if (index === -1) throw new Error('Leave request not found.');
  if (state.records[index].status !== 'Pending') throw new Error('Only pending leave requests can be edited.');

  const employeeCode = String(payload.employeeCode || '').trim();
  const type = String(payload.type || '').trim();
  const start = String(payload.start || '').trim();
  const end = String(payload.end || '').trim();
  const halfDay = Boolean(payload.halfDay);
  const reason = String(payload.reason || '').trim();

  if (!employeeCode) throw new Error('Employee is required.');
  validateEmployeeCode(employeeCode);
  if (!type) throw new Error('Leave type is required.');
  validateLeaveTypeName(type);
  if (!start || !end) throw new Error('Start and end dates are required.');
  if (halfDay && start !== end) {
    throw new Error('Half day requests must have the same start and end date.');
  }
  validateDateRange(start, end);
  if (hasOverlap(employeeCode, start, end, id)) {
    throw new Error('This request overlaps with an existing leave request for the employee.');
  }

  state.records[index] = {
    ...state.records[index],
    employeeCode,
    type,
    leaveFrom: halfDay ? start : start,
    leaveTo: halfDay ? start : end,
    notes: reason,
  };
  return getRecords().find((rec) => rec.id === id) || null;
}

export function cancelLeaveRequest(id) {
  ensureInitialized();
  const index = state.records.findIndex((rec) => rec.id === id);
  if (index === -1) throw new Error('Leave request not found.');
  if (state.records[index].status !== 'Pending') {
    throw new Error('Only pending leave requests can be cancelled.');
  }
  state.records.splice(index, 1);
}

export function setLeaveStatus(id, newStatus) {
  ensureInitialized();
  if (!['Pending', 'Approved', 'Rejected'].includes(newStatus)) {
    throw new Error(`Invalid leave status: ${newStatus}`);
  }
  const index = state.records.findIndex((rec) => rec.id === id);
  if (index === -1) throw new Error('Leave request not found.');
  state.records[index] = { ...state.records[index], status: newStatus };
  return getRecords().find((rec) => rec.id === id) || null;
}

export function importLeaveRows(rows) {
  ensureInitialized();
  const valid = (rows || []).filter((row) => row.valid);
  if (valid.length === 0) {
    throw new Error('No valid rows available to import.');
  }
  let importedCount = 0;
  valid.forEach((row) => {
    const newRecord = {
      id: generateId('leave'),
      employeeCode: row.employeeCode,
      leaveFrom: row.leaveFrom,
      leaveTo: row.leaveTo,
      type: row.type,
      status: row.status,
      notes: row.notes || '',
    };
    if (state.records.some((rec) => rec.employeeCode === newRecord.employeeCode && rec.leaveFrom === newRecord.leaveFrom && rec.leaveTo === newRecord.leaveTo)) {
      return;
    }
    state.records.push(newRecord);
    importedCount += 1;
  });
  return { importedCount, skipped: valid.length - importedCount };
}
