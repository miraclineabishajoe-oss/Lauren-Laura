/**
 * Isolated Attendance Management Service (Prototype Phase)
 *
 * Loads synthetic attendance records from data/attendance-mock.json and reads
 * employee & department reference data from data/employees-mock.json (read-only).
 * Handles filtering, working-hours calculation, calendar aggregation, and CSV import validation.
 */

const ATTENDANCE_MOCK_URL = 'data/attendance-mock.json';
const EMPLOYEES_MOCK_URL = 'data/employees-mock.json';

const state = {
  initialized: false,
  referenceDate: '2026-12-18',
  statuses: [],
  records: [],
  employees: [],
  departments: [],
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

function isValidIsoDate(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function isValidTime24(timeStr) {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(timeStr);
}

function toMinutes(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

export function calculateWorkingHours(checkIn, checkOut) {
  if (!checkIn || !checkOut || !isValidTime24(checkIn) || !isValidTime24(checkOut)) {
    return '—';
  }
  const diff = toMinutes(checkOut) - toMinutes(checkIn);
  if (diff <= 0) return '—';
  const hours = Math.floor(diff / 60);
  const mins = diff % 60;
  return `${hours}h ${String(mins).padStart(2, '0')}m`;
}

function enrichRecord(record) {
  const employee = state.employees.find(
    (emp) => normalizeText(emp.employeeCode) === normalizeText(record.employeeCode)
  );
  return {
    ...clone(record),
    employeeName: employee ? employee.fullName : record.employeeCode,
    departmentId: employee ? employee.departmentId : '',
    departmentName: employee ? employee.departmentName : 'Unassigned',
    workingHours: calculateWorkingHours(record.checkIn, record.checkOut),
  };
}

function ensureInitialized() {
  if (!state.initialized) {
    throw new Error('Attendance service is not initialized. Call initAttendanceData() first.');
  }
}

export async function initAttendanceData() {
  if (state.initialized) {
    return { referenceDate: state.referenceDate, statuses: clone(state.statuses) };
  }

  const [attRes, empRes] = await Promise.all([
    fetch(ATTENDANCE_MOCK_URL, { cache: 'no-store' }),
    fetch(EMPLOYEES_MOCK_URL, { cache: 'no-store' }),
  ]);

  if (!attRes.ok) {
    throw new Error(`Unable to load attendance mock data (${attRes.status} ${attRes.statusText}).`);
  }

  const attData = await attRes.json();
  state.referenceDate = attData.referenceDate || new Date().toISOString().slice(0, 10);
  state.statuses = Array.isArray(attData.statuses)
    ? [...attData.statuses]
    : ['Present', 'Absent', 'Late', 'Half Day', 'On Leave'];
  state.records = Array.isArray(attData.records) ? clone(attData.records) : [];

  if (empRes.ok) {
    const empData = await empRes.json();
    state.employees = Array.isArray(empData.employees) ? clone(empData.employees) : [];
    state.departments = Array.isArray(empData.departments) ? clone(empData.departments) : [];
  }

  state.initialized = true;
  return { referenceDate: state.referenceDate, statuses: clone(state.statuses) };
}

export function getReferenceDate() {
  ensureInitialized();
  return state.referenceDate;
}

export function getAttendanceStatuses() {
  ensureInitialized();
  return clone(state.statuses);
}

export function getEmployeesList() {
  ensureInitialized();
  return clone(state.employees);
}

export function getDepartmentsList() {
  ensureInitialized();
  return clone(state.departments);
}

export function getAttendanceDashboardMetrics(targetDate = state.referenceDate) {
  ensureInitialized();
  const todayRecords = state.records.filter((rec) => rec.attendanceDate === targetDate);

  return {
    referenceDate: targetDate,
    totalEmployees: state.employees.length,
    presentToday: todayRecords.filter((rec) => rec.status === 'Present').length,
    absentToday: todayRecords.filter((rec) => rec.status === 'Absent').length,
    lateArrivals: todayRecords.filter((rec) => rec.status === 'Late').length,
    onLeave: todayRecords.filter((rec) => rec.status === 'On Leave').length,
  };
}

export function getAttendanceRecords({
  search = '',
  departmentId = 'ALL',
  date = '',
  status = 'ALL',
} = {}) {
  ensureInitialized();
  const query = normalizeText(search);

  return state.records
    .map(enrichRecord)
    .filter((rec) => {
      const matchesDept = departmentId === 'ALL' || rec.departmentId === departmentId;
      const matchesStatus = status === 'ALL' || rec.status === status;
      const matchesDate = !date || rec.attendanceDate === date;
      const matchesQuery =
        !query ||
        normalizeText(rec.employeeName).includes(query) ||
        normalizeText(rec.employeeCode).includes(query);
      return matchesDept && matchesStatus && matchesDate && matchesQuery;
    })
    .sort((a, b) => b.attendanceDate.localeCompare(a.attendanceDate) || a.employeeCode.localeCompare(b.employeeCode));
}

export function getCalendarMonthData(year, monthIndex, employeeCode = 'ALL') {
  ensureInitialized();
  const monthPrefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}-`;

  const filtered = state.records.filter((rec) => {
    const inMonth = rec.attendanceDate.startsWith(monthPrefix);
    const matchesEmp =
      employeeCode === 'ALL' || normalizeText(rec.employeeCode) === normalizeText(employeeCode);
    return inMonth && matchesEmp;
  });

  const byDate = {};
  filtered.forEach((rec) => {
    if (!byDate[rec.attendanceDate]) {
      byDate[rec.attendanceDate] = [];
    }
    byDate[rec.attendanceDate].push(enrichRecord(rec));
  });

  return byDate;
}

function splitCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseAndValidateCsvImport(csvText) {
  ensureInitialized();
  const lines = String(csvText ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new Error('CSV file must include a header row and at least one attendance data row.');
  }

  const headers = splitCsvLine(lines[0]).map((h) => normalizeText(h));
  const requiredHeaders = ['employee_code', 'attendance_date', 'check_in', 'check_out', 'status'];
  const missingHeaders = requiredHeaders.filter((req) => !headers.includes(req));

  if (missingHeaders.length > 0) {
    throw new Error(
      `Missing required CSV column(s): ${missingHeaders.join(', ')}. Expected headers: ${requiredHeaders.join(', ')}`
    );
  }

  const idxMap = Object.fromEntries(headers.map((h, i) => [h, i]));
  const existingKeys = new Set(
    state.records.map((rec) => `${normalizeText(rec.employeeCode)}|${rec.attendanceDate}`)
  );
  const seenImportKeys = new Set();
  const statusRequiresTimes = new Set(['Present', 'Late', 'Half Day']);

  const rows = [];
  let valid = 0;
  let invalid = 0;
  let duplicate = 0;

  for (let i = 1; i < lines.length; i += 1) {
    const cols = splitCsvLine(lines[i]);
    const employeeCode = (cols[idxMap.employee_code] || '').toUpperCase();
    const attendanceDate = cols[idxMap.attendance_date] || '';
    const checkIn = cols[idxMap.check_in] || '';
    const checkOut = cols[idxMap.check_out] || '';
    const rawStatus = cols[idxMap.status] || '';
    const matchedStatus = state.statuses.find((s) => normalizeText(s) === normalizeText(rawStatus));
    const notes = idxMap.notes !== undefined ? cols[idxMap.notes] || '' : '';

    const errors = [];
    const employee = state.employees.find(
      (emp) => normalizeText(emp.employeeCode) === normalizeText(employeeCode)
    );

    if (!employeeCode) {
      errors.push('Missing employee_code.');
    } else if (!employee) {
      errors.push(`Unknown employee code "${employeeCode}".`);
    }

    if (!attendanceDate) {
      errors.push('Missing attendance_date.');
    } else if (!isValidIsoDate(attendanceDate)) {
      errors.push(`Invalid date "${attendanceDate}" (expected YYYY-MM-DD).`);
    }

    if (!rawStatus) {
      errors.push('Missing status.');
    } else if (!matchedStatus) {
      errors.push(`Invalid status "${rawStatus}". Allowed: ${state.statuses.join(', ')}.`);
    }

    if (checkIn && !isValidTime24(checkIn)) {
      errors.push(`Invalid check_in "${checkIn}" (expected HH:MM 24-hour).`);
    }
    if (checkOut && !isValidTime24(checkOut)) {
      errors.push(`Invalid check_out "${checkOut}" (expected HH:MM 24-hour).`);
    }

    if (matchedStatus && statusRequiresTimes.has(matchedStatus)) {
      if (!checkIn) errors.push(`check_in is required for status "${matchedStatus}".`);
      if (!checkOut) errors.push(`check_out is required for status "${matchedStatus}".`);
    }

    if (checkIn && checkOut && isValidTime24(checkIn) && isValidTime24(checkOut)) {
      if (toMinutes(checkOut) <= toMinutes(checkIn)) {
        errors.push('check_out must be later than check_in.');
      }
    }

    const dedupeKey = `${normalizeText(employeeCode)}|${attendanceDate}`;
    let isDuplicate = false;
    if (employeeCode && isValidIsoDate(attendanceDate)) {
      if (existingKeys.has(dedupeKey)) {
        isDuplicate = true;
        errors.push(`Duplicate: record already exists for ${employeeCode} on ${attendanceDate}.`);
      } else if (seenImportKeys.has(dedupeKey)) {
        isDuplicate = true;
        errors.push(`Duplicate row in CSV for ${employeeCode} on ${attendanceDate}.`);
      }
    }

    let validationState = 'valid';
    if (isDuplicate) {
      validationState = 'duplicate';
      duplicate += 1;
    } else if (errors.length > 0) {
      validationState = 'invalid';
      invalid += 1;
    } else {
      seenImportKeys.add(dedupeKey);
      valid += 1;
    }

    rows.push({
      rowNumber: i + 1,
      employeeCode,
      employeeName: employee ? employee.fullName : 'Unknown Employee',
      attendanceDate,
      checkIn,
      checkOut,
      status: matchedStatus || rawStatus,
      notes,
      validationState,
      errors,
    });
  }

  return {
    rows,
    summary: {
      total: rows.length,
      valid,
      invalid,
      duplicate,
    },
  };
}

export function commitValidImportRows(validatedRows) {
  ensureInitialized();
  const validRows = (validatedRows || []).filter((row) => row.validationState === 'valid');
  if (validRows.length === 0) {
    throw new Error('No valid non-duplicate rows are available to import.');
  }

  let importedCount = 0;
  validRows.forEach((row) => {
    const exists = state.records.some(
      (rec) =>
        normalizeText(rec.employeeCode) === normalizeText(row.employeeCode) &&
        rec.attendanceDate === row.attendanceDate
    );
    if (!exists) {
      state.records.unshift({
        id: generateId('att'),
        employeeCode: row.employeeCode,
        attendanceDate: row.attendanceDate,
        checkIn: row.checkIn,
        checkOut: row.checkOut,
        status: row.status,
        notes: row.notes || 'Imported via CSV preview',
      });
      importedCount += 1;
    }
  });

  return {
    importedCount,
    skippedCount: validatedRows.length - importedCount,
  };
}

export function getSampleCsvContent() {
  return [
    'employee_code,attendance_date,check_in,check_out,status,notes',
    'EMP-2026-001,2026-12-19,09:02,18:05,Present,Valid new attendance row',
    'EMP-2026-002,2026-12-19,09:35,18:20,Late,Valid late arrival',
    'EMP-2026-001,2026-12-18,09:00,18:00,Present,Duplicate of existing record',
    'EMP-2026-999,2026-12-19,09:00,18:00,Present,Unknown employee code',
    'EMP-2026-003,2026-13-40,09:00,18:00,Present,Invalid calendar date',
    'EMP-2026-004,2026-12-19,18:00,09:00,Present,Check-out before check-in',
  ].join('\n');
}
