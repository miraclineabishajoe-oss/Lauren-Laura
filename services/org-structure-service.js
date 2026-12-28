/**
 * Isolated Departments & Designations Service (Prototype Phase)
 *
 * Loads synthetic organizational data from data/org-structure-mock.json and
 * performs read-only employee count aggregation from data/employees-mock.json
 * without modifying any Employee Management files.
 */

const ORG_MOCK_URL = 'data/org-structure-mock.json';
const EMPLOYEES_MOCK_URL = 'data/employees-mock.json';

const state = {
  initialized: false,
  jobLevels: [],
  statuses: [],
  departments: [],
  designations: [],
  employeesReadOnly: [],
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeText(value) {
  return String(value ?? '').trim().toLowerCase();
}

function normalizeCode(value) {
  return String(value ?? '').trim().toUpperCase();
}

function generateId(prefix) {
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

function countEmployeesForDepartment(department) {
  return state.employeesReadOnly.filter(
    (emp) =>
      emp.departmentId === department.id ||
      normalizeText(emp.departmentName) === normalizeText(department.name)
  ).length;
}

function enrichDepartment(department) {
  const designationCount = state.designations.filter(
    (desig) => desig.departmentId === department.id
  ).length;

  return {
    ...clone(department),
    employeeCount: countEmployeesForDepartment(department),
    designationCount,
  };
}

function enrichDesignation(designation) {
  const department = state.departments.find((dept) => dept.id === designation.departmentId);
  return {
    ...clone(designation),
    departmentName: department ? department.name : 'Unassigned Department',
    departmentCode: department ? department.code : 'N/A',
    departmentStatus: department ? department.status : 'Inactive',
  };
}

function ensureInitialized() {
  if (!state.initialized) {
    throw new Error('Org structure service is not initialized. Call initOrgStructureData() first.');
  }
}

export async function initOrgStructureData() {
  if (state.initialized) {
    return {
      jobLevels: clone(state.jobLevels),
      statuses: clone(state.statuses),
    };
  }

  const orgResponse = await fetch(ORG_MOCK_URL, { cache: 'no-store' });
  if (!orgResponse.ok) {
    throw new Error(
      `Unable to load organization mock data (${orgResponse.status} ${orgResponse.statusText}).`
    );
  }

  const orgData = await orgResponse.json();
  state.jobLevels = Array.isArray(orgData.jobLevels) ? [...orgData.jobLevels] : [];
  state.statuses = Array.isArray(orgData.statuses) ? [...orgData.statuses] : ['Active', 'Inactive'];
  state.departments = Array.isArray(orgData.departments) ? clone(orgData.departments) : [];
  state.designations = Array.isArray(orgData.designations) ? clone(orgData.designations) : [];

  // Read-only fetch of existing employee mock data for live department headcount calculation
  try {
    const empResponse = await fetch(EMPLOYEES_MOCK_URL, { cache: 'no-store' });
    if (empResponse.ok) {
      const empData = await empResponse.json();
      state.employeesReadOnly = Array.isArray(empData.employees) ? clone(empData.employees) : [];
    } else {
      state.employeesReadOnly = [];
    }
  } catch {
    state.employeesReadOnly = [];
  }

  state.initialized = true;

  return {
    jobLevels: clone(state.jobLevels),
    statuses: clone(state.statuses),
  };
}

export function getJobLevels() {
  ensureInitialized();
  return clone(state.jobLevels);
}

export function getOrgStatuses() {
  ensureInitialized();
  return clone(state.statuses);
}

export function getOrgMetrics() {
  ensureInitialized();
  const totalDepartments = state.departments.length;
  const activeDepartments = state.departments.filter((dept) => dept.status === 'Active').length;
  const totalDesignations = state.designations.length;
  const associatedEmployees = state.employeesReadOnly.filter((emp) =>
    state.departments.some(
      (dept) =>
        emp.departmentId === dept.id ||
        normalizeText(emp.departmentName) === normalizeText(dept.name)
    )
  ).length;

  return {
    totalDepartments,
    activeDepartments,
    totalDesignations,
    associatedEmployees,
  };
}

export function getDepartments({ search = '', status = 'ALL' } = {}) {
  ensureInitialized();
  const query = normalizeText(search);

  return state.departments
    .filter((dept) => {
      const matchesStatus = status === 'ALL' || dept.status === status;
      const matchesQuery =
        !query ||
        normalizeText(dept.name).includes(query) ||
        normalizeText(dept.code).includes(query) ||
        normalizeText(dept.head).includes(query) ||
        normalizeText(dept.description).includes(query);
      return matchesStatus && matchesQuery;
    })
    .map(enrichDepartment);
}

export function getDepartmentById(id) {
  ensureInitialized();
  const department = state.departments.find((item) => item.id === id);
  return department ? enrichDepartment(department) : null;
}

export function saveDepartment(payload) {
  ensureInitialized();
  const code = normalizeCode(payload.code);
  const name = String(payload.name || '').trim();
  const head = String(payload.head || '').trim();
  const description = String(payload.description || '').trim();
  const status = String(payload.status || 'Active').trim();

  if (!code) throw new Error('Department code is required.');
  if (!/^[A-Z0-9_-]{2,20}$/.test(code)) {
    throw new Error('Department code must be 2-20 characters using letters, numbers, hyphens, or underscores.');
  }
  if (!name) throw new Error('Department name is required.');
  if (!head) throw new Error('Department head is required.');
  if (!state.statuses.includes(status)) {
    throw new Error(`Invalid department status: ${status}`);
  }

  const duplicateCode = state.departments.find(
    (item) => normalizeCode(item.code) === code && item.id !== payload.id
  );
  if (duplicateCode) {
    throw new Error(`Department code "${code}" is already in use by "${duplicateCode.name}".`);
  }

  if (payload.id) {
    const index = state.departments.findIndex((item) => item.id === payload.id);
    if (index === -1) {
      throw new Error('Department record not found.');
    }

    state.departments[index] = {
      ...state.departments[index],
      code,
      name,
      head,
      description,
      status,
    };

    return getDepartmentById(payload.id);
  }

  const newDepartment = {
    id: generateId('dept'),
    code,
    name,
    head,
    description,
    status,
  };
  state.departments.unshift(newDepartment);
  return getDepartmentById(newDepartment.id);
}

export function toggleDepartmentStatus(departmentId) {
  ensureInitialized();
  const index = state.departments.findIndex((item) => item.id === departmentId);
  if (index === -1) {
    throw new Error('Department record not found.');
  }

  const nextStatus = state.departments[index].status === 'Active' ? 'Inactive' : 'Active';
  state.departments[index] = {
    ...state.departments[index],
    status: nextStatus,
  };
  return getDepartmentById(departmentId);
}

export function getDesignations({ search = '', departmentId = 'ALL', status = 'ALL' } = {}) {
  ensureInitialized();
  const query = normalizeText(search);

  return state.designations
    .filter((desig) => {
      const matchesDept = departmentId === 'ALL' || desig.departmentId === departmentId;
      const matchesStatus = status === 'ALL' || desig.status === status;
      const matchesQuery =
        !query ||
        normalizeText(desig.title).includes(query) ||
        normalizeText(desig.jobLevel).includes(query) ||
        normalizeText(desig.description).includes(query);
      return matchesDept && matchesStatus && matchesQuery;
    })
    .map(enrichDesignation);
}

export function getDesignationById(id) {
  ensureInitialized();
  const designation = state.designations.find((item) => item.id === id);
  return designation ? enrichDesignation(designation) : null;
}

export function saveDesignation(payload) {
  ensureInitialized();
  const title = String(payload.title || '').trim();
  const departmentId = String(payload.departmentId || '').trim();
  const jobLevel = String(payload.jobLevel || '').trim();
  const description = String(payload.description || '').trim();
  const status = String(payload.status || 'Active').trim();

  if (!title) throw new Error('Designation name is required.');
  if (!state.departments.some((dept) => dept.id === departmentId)) {
    throw new Error('Please select a valid department.');
  }
  if (!jobLevel || !state.jobLevels.includes(jobLevel)) {
    throw new Error('Please select a valid job level.');
  }
  if (!state.statuses.includes(status)) {
    throw new Error(`Invalid designation status: ${status}`);
  }

  const duplicateInDept = state.designations.find(
    (item) =>
      item.departmentId === departmentId &&
      normalizeText(item.title) === normalizeText(title) &&
      item.id !== payload.id
  );
  if (duplicateInDept) {
    const dept = state.departments.find((item) => item.id === departmentId);
    throw new Error(
      `Designation "${title}" already exists in the ${dept ? dept.name : 'selected'} department.`
    );
  }

  if (payload.id) {
    const index = state.designations.findIndex((item) => item.id === payload.id);
    if (index === -1) {
      throw new Error('Designation record not found.');
    }

    state.designations[index] = {
      ...state.designations[index],
      title,
      departmentId,
      jobLevel,
      description,
      status,
    };

    return getDesignationById(payload.id);
  }

  const newDesignation = {
    id: generateId('desig'),
    title,
    departmentId,
    jobLevel,
    description,
    status,
  };
  state.designations.unshift(newDesignation);
  return getDesignationById(newDesignation.id);
}

export function toggleDesignationStatus(designationId) {
  ensureInitialized();
  const index = state.designations.findIndex((item) => item.id === designationId);
  if (index === -1) {
    throw new Error('Designation record not found.');
  }

  const nextStatus = state.designations[index].status === 'Active' ? 'Inactive' : 'Active';
  state.designations[index] = {
    ...state.designations[index],
    status: nextStatus,
  };
  return getDesignationById(designationId);
}
