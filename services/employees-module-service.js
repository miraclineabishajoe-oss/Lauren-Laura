/**
 * Isolated Employees Module Service (Prototype Phase)
 *
 * Loads synthetic employee, department, designation, onboarding, and document
 * data from data/employees-mock.json and manages in-memory state.
 * Kept separate from services/employee-service.js (which remains untouched).
 */

const MOCK_DATA_URL = 'data/employees-mock.json';
const RECRUITMENT_MOCK_URL = 'data/recruitment-mock.json';

const state = {
  initialized: false,
  departments: [],
  designations: [],
  employmentStatuses: [],
  employmentTypes: [],
  onboardingTaskStatuses: [],
  documentStatuses: [],
  employees: [],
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

function generateEmployeeCode() {
  const existingNumbers = state.employees
    .map((emp) => {
      const match = String(emp.employeeCode || '').match(/(\d+)$/);
      return match ? Number(match[1]) : 0;
    })
    .filter((num) => !Number.isNaN(num));
  const next = (existingNumbers.length ? Math.max(...existingNumbers) : 0) + 1;
  return `EMP-2026-${String(next).padStart(3, '0')}`;
}

function computeOnboardingProgress(tasks = []) {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.status === 'Completed').length;
  const pending = total - completed;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { total, completed, pending, percent };
}

function computeDocumentSummary(documents = []) {
  return {
    total: documents.length,
    verified: documents.filter((doc) => doc.status === 'Verified').length,
    submitted: documents.filter((doc) => doc.status === 'Submitted').length,
    pending: documents.filter((doc) => doc.status === 'Pending').length,
  };
}

function enrichEmployee(employee) {
  const department = state.departments.find((item) => item.id === employee.departmentId);
  const designation = state.designations.find((item) => item.id === employee.designationId);
  const tasks = Array.isArray(employee.onboardingTasks) ? employee.onboardingTasks : [];
  const documents = Array.isArray(employee.documents) ? employee.documents : [];

  return {
    ...clone(employee),
    departmentName: department ? department.name : employee.departmentName || 'Unassigned',
    designationTitle: designation ? designation.title : employee.designationTitle || 'Unassigned',
    onboardingProgress: computeOnboardingProgress(tasks),
    documentSummary: computeDocumentSummary(documents),
  };
}

function buildDefaultOnboardingTasks(joiningDate) {
  const baseDate = joiningDate || new Date().toISOString().slice(0, 10);
  return [
    {
      id: generateId('task'),
      title: 'Sign employment agreement & NDA',
      category: 'HR',
      dueDate: baseDate,
      status: 'Pending',
    },
    {
      id: generateId('task'),
      title: 'Provision corporate email & system access',
      category: 'IT',
      dueDate: baseDate,
      status: 'Pending',
    },
    {
      id: generateId('task'),
      title: 'Complete company & client orientation',
      category: 'Orientation',
      dueDate: baseDate,
      status: 'Pending',
    },
    {
      id: generateId('task'),
      title: 'Submit identity and education documents',
      category: 'Documents',
      dueDate: baseDate,
      status: 'Pending',
    },
  ];
}

function buildDefaultDocuments(joiningDate) {
  const baseDate = joiningDate || new Date().toISOString().slice(0, 10);
  return [
    {
      id: generateId('doc'),
      name: 'Government Photo ID',
      category: 'Identity',
      updatedDate: baseDate,
      status: 'Pending',
    },
    {
      id: generateId('doc'),
      name: 'Signed Employment Letter',
      category: 'Employment',
      updatedDate: baseDate,
      status: 'Pending',
    },
    {
      id: generateId('doc'),
      name: 'Education Certificate',
      category: 'Education',
      updatedDate: baseDate,
      status: 'Pending',
    },
  ];
}

function ensureInitialized() {
  if (!state.initialized) {
    throw new Error('Employees service is not initialized. Call initEmployeesData() first.');
  }
}

export async function initEmployeesData() {
  if (state.initialized) {
    return {
      departments: clone(state.departments),
      designations: clone(state.designations),
    };
  }

  const response = await fetch(MOCK_DATA_URL, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Unable to load employees mock data (${response.status} ${response.statusText}).`);
  }

  const data = await response.json();
  state.departments = Array.isArray(data.departments) ? clone(data.departments) : [];
  state.designations = Array.isArray(data.designations) ? clone(data.designations) : [];
  state.employmentStatuses = Array.isArray(data.employmentStatuses) ? [...data.employmentStatuses] : [];
  state.employmentTypes = Array.isArray(data.employmentTypes) ? [...data.employmentTypes] : [];
  state.onboardingTaskStatuses = Array.isArray(data.onboardingTaskStatuses)
    ? [...data.onboardingTaskStatuses]
    : ['Pending', 'Completed'];
  state.documentStatuses = Array.isArray(data.documentStatuses)
    ? [...data.documentStatuses]
    : ['Pending', 'Submitted', 'Verified'];
  state.employees = Array.isArray(data.employees) ? clone(data.employees) : [];

  // Load persisted converted employees from localStorage and merge with mock employees
  try {
    const stored = localStorage.getItem('hrms_converted_employees');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        const existingCandidateIds = new Set(
          state.employees.filter((emp) => emp.candidateId).map((emp) => emp.candidateId)
        );
        for (const emp of parsed) {
          if (emp.candidateId && !existingCandidateIds.has(emp.candidateId)) {
            state.employees.push(clone(emp));
            existingCandidateIds.add(emp.candidateId);
          }
        }
      }
    }
  } catch (e) {
    // Ignore localStorage errors (private mode, quota exceeded, etc.)
  }

  // Load persisted employees from localStorage
  try {
    const stored = localStorage.getItem('hrms_employees');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        const existingIds = new Set(state.employees.map((emp) => emp.id));
        for (const emp of parsed) {
          if (!existingIds.has(emp.id)) {
            state.employees.push(clone(emp));
            existingIds.add(emp.id);
          }
        }
      }
    }
  } catch (e) {
    // Ignore localStorage errors (private mode, quota exceeded, etc.)
  }

  state.initialized = true;

  return {
    departments: clone(state.departments),
    designations: clone(state.designations),
  };
}

export function getDepartments() {
  ensureInitialized();
  return clone(state.departments);
}

export function getDesignations(departmentId = 'ALL') {
  ensureInitialized();
  if (!departmentId || departmentId === 'ALL') {
    return clone(state.designations);
  }
  return clone(state.designations.filter((item) => item.departmentId === departmentId));
}

export function getEmploymentStatuses() {
  ensureInitialized();
  return clone(state.employmentStatuses);
}

export function getEmploymentTypes() {
  ensureInitialized();
  return clone(state.employmentTypes);
}

export function getOnboardingTaskStatuses() {
  ensureInitialized();
  return clone(state.onboardingTaskStatuses);
}

export function getDocumentStatuses() {
  ensureInitialized();
  return clone(state.documentStatuses);
}

export function getEmployeeMetrics() {
  ensureInitialized();
  const totalEmployees = state.employees.length;
  const activeCount = state.employees.filter((emp) => emp.status === 'Active').length;
  const onboardingCount = state.employees.filter((emp) => emp.status === 'Onboarding').length;

  let totalDocs = 0;
  let verifiedDocs = 0;
  let totalOnboardingTasks = 0;
  let completedOnboardingTasks = 0;

  state.employees.forEach((emp) => {
    const docs = Array.isArray(emp.documents) ? emp.documents : [];
    totalDocs += docs.length;
    verifiedDocs += docs.filter((doc) => doc.status === 'Verified').length;

    const tasks = Array.isArray(emp.onboardingTasks) ? emp.onboardingTasks : [];
    totalOnboardingTasks += tasks.length;
    completedOnboardingTasks += tasks.filter((task) => task.status === 'Completed').length;
  });

  return {
    totalEmployees,
    activeCount,
    onboardingCount,
    verifiedDocs,
    totalDocs,
    completedOnboardingTasks,
    pendingOnboardingTasks: totalOnboardingTasks - completedOnboardingTasks,
    totalOnboardingTasks,
  };
}

export function getEmployees({ search = '', departmentId = 'ALL', status = 'ALL' } = {}) {
  ensureInitialized();
  const query = normalizeText(search);

  return state.employees
    .filter((employee) => {
      const matchesDept = departmentId === 'ALL' || employee.departmentId === departmentId;
      const matchesStatus = status === 'ALL' || employee.status === status;
      const matchesQuery =
        !query ||
        normalizeText(employee.fullName).includes(query) ||
        normalizeText(employee.employeeCode).includes(query);
      return matchesDept && matchesStatus && matchesQuery;
    })
    .map(enrichEmployee);
}

export function getEmployeeById(id) {
  ensureInitialized();
  const employee = state.employees.find((item) => item.id === id);
  return employee ? enrichEmployee(employee) : null;
}

export function saveEmployee(payload) {
  ensureInitialized();

  const fullName = String(payload.fullName || '').trim();
  const workEmail = String(payload.workEmail || '').trim();
  const personalEmail = String(payload.personalEmail || '').trim();
  const phone = String(payload.phone || '').trim();
  const dateOfBirth = String(payload.dateOfBirth || '').trim();
  const address = String(payload.address || '').trim();
  const emergencyContactName = String(payload.emergencyContactName || '').trim();
  const emergencyContactPhone = String(payload.emergencyContactPhone || '').trim();
  const departmentId = String(payload.departmentId || '').trim();
  const designationId = String(payload.designationId || '').trim();
  const clientName = String(payload.clientName || '').trim();
  const reportingManager = String(payload.reportingManager || '').trim();
  const workLocation = String(payload.workLocation || '').trim();
  const joiningDate = String(payload.joiningDate || '').trim();
  const employmentType = String(payload.employmentType || 'Full-time').trim();
  const status = String(payload.status || 'Onboarding').trim();

  if (!fullName) throw new Error('Employee full name is required.');
  if (!workEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail)) {
    throw new Error('A valid work email address is required.');
  }
  if (!/^\d{10}$/.test(phone)) {
    throw new Error('Mobile phone number must be exactly 10 numeric digits.');
  }
  if (emergencyContactPhone && !/^\d{10}$/.test(emergencyContactPhone)) {
    throw new Error('Emergency phone number must be exactly 10 numeric digits.');
  }
  if (!state.departments.some((dept) => dept.id === departmentId)) {
    throw new Error('Please select a valid department.');
  }
  if (!state.designations.some((desig) => desig.id === designationId)) {
    throw new Error('Please select a valid designation.');
  }
  if (!joiningDate) throw new Error('Joining date is required.');
  if (!state.employmentTypes.includes(employmentType)) {
    throw new Error(`Invalid employment type: ${employmentType}`);
  }
  if (!state.employmentStatuses.includes(status)) {
    throw new Error(`Invalid employment status: ${status}`);
  }

  const duplicateEmail = state.employees.find(
    (item) => normalizeText(item.workEmail) === normalizeText(workEmail) && item.id !== payload.id
  );
  if (duplicateEmail) {
    throw new Error('Another employee record already uses this work email address.');
  }

  const department = state.departments.find((dept) => dept.id === departmentId);
  const designation = state.designations.find((desig) => desig.id === designationId);

  if (payload.id) {
    const index = state.employees.findIndex((item) => item.id === payload.id);
    if (index === -1) {
      throw new Error('Employee record not found.');
    }

    state.employees[index] = {
      ...state.employees[index],
      fullName,
      workEmail,
      personalEmail,
      phone,
      dateOfBirth,
      address,
      emergencyContactName,
      emergencyContactPhone,
      departmentId,
      departmentName: department.name,
      designationId,
      designationTitle: designation.title,
      clientName: clientName || state.employees[index].clientName,
      reportingManager,
      workLocation,
      joiningDate,
      employmentType,
      status,
    };

    // Persist to localStorage
    try {
      localStorage.setItem('hrms_employees', JSON.stringify(state.employees));
    } catch (e) {
      // Ignore localStorage errors (private mode, quota exceeded, etc.)
    }

    return getEmployeeById(payload.id);
  }

  const newEmployee = {
    id: generateId('emp'),
    employeeCode: generateEmployeeCode(),
    fullName,
    workEmail,
    personalEmail,
    phone,
    dateOfBirth,
    address,
    emergencyContactName,
    emergencyContactPhone,
    departmentId,
    departmentName: department.name,
    designationId,
    designationTitle: designation.title,
    clientName: clientName || 'Lauren & Laura Internal',
    reportingManager: reportingManager || 'Unassigned',
    workLocation: workLocation || 'Bengaluru (Hybrid)',
    joiningDate,
    employmentType,
    status,
    onboardingTasks: buildDefaultOnboardingTasks(joiningDate),
    documents: buildDefaultDocuments(joiningDate),
    candidateId: payload.candidateId || null,
  };

  state.employees.unshift(newEmployee);

  // Persist to localStorage
  try {
    localStorage.setItem('hrms_employees', JSON.stringify(state.employees));
  } catch (e) {
    // Ignore localStorage errors (private mode, quota exceeded, etc.)
  }

  return getEmployeeById(newEmployee.id);
}

export async function convertCandidateToEmployee(candidateId, joiningDate) {
  await initEmployeesData();
  ensureInitialized();
  if (!joiningDate || !/^\d{4}-\d{2}-\d{2}$/.test(String(joiningDate))) {
    throw new Error('A valid joining date (YYYY-MM-DD) is required for conversion.');
  }

  const response = await fetch(RECRUITMENT_MOCK_URL, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Unable to load recruitment mock data (${response.status} ${response.statusText}).`);
  }
  const recruitmentData = await response.json();
  const candidate = (recruitmentData.candidates || []).find((item) => item.id === candidateId);
  if (!candidate) {
    throw new Error(`Candidate record not found: ${candidateId}`);
  }

  if (state.employees.some((emp) => emp.candidateId === candidateId)) {
    throw new Error(`Candidate ${candidateId} has already been converted to an employee.`);
  }

  const existingEmail = state.employees.find(
    (emp) => normalizeText(emp.workEmail) === normalizeText(candidate.email)
  );
  if (existingEmail && !existingEmail.candidateId) {
    throw new Error(
      `Conversion conflict: employee ${existingEmail.employeeCode} already uses work email ${candidate.email} without a candidate link.`
    );
  }

  const job = (recruitmentData.jobOpenings || []).find((item) => item.id === candidate.jobOpeningId);
  if (!job) {
    throw new Error(`Job opening not found for candidate ${candidateId}.`);
  }

  const department = state.departments.find((dept) => dept.name === job.department);
  if (!department) {
    throw new Error(`Department "${job.department}" not found for candidate ${candidateId}.`);
  }

  const designation = state.designations.find((desig) => desig.title === job.title);
  if (!designation) {
    throw new Error(`Designation "${job.title}" not found for candidate ${candidateId}.`);
  }

  if (!state.employmentTypes.includes(job.employmentType)) {
    throw new Error(`Invalid employment type "${job.employmentType}" for candidate ${candidateId}.`);
  }

  const digits = String(candidate.phone || '').replace(/\D/g, '');
  let phone = digits;
  if (phone.startsWith('91') && phone.length > 10) {
    phone = phone.slice(2);
  }
  if (!/^\d{10}$/.test(phone)) {
    throw new Error(`Candidate phone ${candidate.phone} is not a valid 10-digit number.`);
  }

  const payload = {
    fullName: candidate.fullName,
    workEmail: candidate.email,
    personalEmail: '',
    phone,
    dateOfBirth: '',
    address: candidate.location || '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    departmentId: department.id,
    designationId: designation.id,
    clientName: job.clientName || 'Lauren & Laura Internal',
    reportingManager: '',
    workLocation: job.location,
    joiningDate,
    employmentType: job.employmentType,
    status: 'Onboarding',
    candidateId: candidate.id,
    onboardingTasks: [],
    documents: [],
  };

  const created = saveEmployee(payload);

  // Persist converted employee to localStorage for cross-page availability
  try {
    const stored = localStorage.getItem('hrms_converted_employees');
    const parsed = stored ? JSON.parse(stored) : [];
    if (!Array.isArray(parsed)) throw new Error('invalid storage');
    if (!parsed.some((emp) => emp.candidateId === candidateId)) {
      parsed.push(clone(created));
      localStorage.setItem('hrms_converted_employees', JSON.stringify(parsed));
    }
  } catch (e) {
    // Ignore localStorage errors (private mode, quota exceeded, etc.)
  }

  return created;
}

export function updateOnboardingTaskStatus(employeeId, taskId, newStatus) {
  ensureInitialized();
  if (!state.onboardingTaskStatuses.includes(newStatus)) {
    throw new Error(`Invalid onboarding task status: ${newStatus}`);
  }

  const empIndex = state.employees.findIndex((item) => item.id === employeeId);
  if (empIndex === -1) {
    throw new Error('Employee record not found.');
  }

  const tasks = state.employees[empIndex].onboardingTasks || [];
  const taskIndex = tasks.findIndex((task) => task.id === taskId);
  if (taskIndex === -1) {
    throw new Error('Onboarding task not found.');
  }

  tasks[taskIndex] = {
    ...tasks[taskIndex],
    status: newStatus,
  };

  return getEmployeeById(employeeId);
}

export function updateEmployeeDocumentStatus(employeeId, documentId, newStatus) {
  ensureInitialized();
  if (!state.documentStatuses.includes(newStatus)) {
    throw new Error(`Invalid document status: ${newStatus}`);
  }

  const empIndex = state.employees.findIndex((item) => item.id === employeeId);
  if (empIndex === -1) {
    throw new Error('Employee record not found.');
  }

  const documents = state.employees[empIndex].documents || [];
  const docIndex = documents.findIndex((doc) => doc.id === documentId);
  if (docIndex === -1) {
    throw new Error('Employee document record not found.');
  }

  documents[docIndex] = {
    ...documents[docIndex],
    status: newStatus,
    updatedDate: new Date().toISOString().slice(0, 10),
  };

  return getEmployeeById(employeeId);
}
