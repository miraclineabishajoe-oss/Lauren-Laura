import {
  initEmployeesData,
  getDepartments,
  getDesignations,
  getEmployeeById,
  getEmployeeMetrics,
  getEmploymentStatuses,
  getEmploymentTypes,
  saveEmployee,
} from '../../../services/employees-module-service.js';
import { createEmployeeDirectoryView } from './employee-directory-view.js';
import { createEmployeeProfileView } from './employee-profile-view.js';
import { createOnboardingView } from './onboarding-view.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getBadgeClass(status) {
  const slug = String(status || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-');
  return `emp-badge--${slug}`;
}

function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function populateSelect(selectEl, options, { defaultOption = null, preserveValue = false } = {}) {
  const previousValue = preserveValue ? selectEl.value : '';
  const items = [];

  if (defaultOption) {
    items.push(defaultOption);
  }
  items.push(...options);

  selectEl.innerHTML = items
    .map(
      (opt) =>
        `<option value="${escapeHtml(opt.value)}">${escapeHtml(opt.label)}</option>`
    )
    .join('');

  if (preserveValue && items.some((opt) => opt.value === previousValue)) {
    selectEl.value = previousValue;
  }
}

function renderMetrics() {
  const metrics = getEmployeeMetrics();
  document.getElementById('kpiTotalEmployees').textContent = metrics.totalEmployees;
  document.getElementById('kpiActiveEmployees').textContent = metrics.activeCount;
  document.getElementById('kpiOnboardingEmployees').textContent = metrics.onboardingCount;
  document.getElementById('kpiOnboardingTasks').textContent =
    `${metrics.completedOnboardingTasks} / ${metrics.totalOnboardingTasks} tasks completed`;
  document.getElementById('kpiVerifiedDocs').textContent = metrics.verifiedDocs;
}

function showAlert(message, variant = 'success') {
  const host = document.getElementById('employeesAlertHost');
  host.innerHTML = `
    <div class="alert alert-${escapeHtml(variant)} alert-dismissible fade show py-2 mb-0" role="alert">
      <span>${escapeHtml(message)}</span>
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>
  `;
}

function setupEmployeeFormModal({ onSaved }) {
  const modalEl = document.getElementById('employeeFormModal');
  const formEl = document.getElementById('employeeForm');
  const modalTitleEl = document.getElementById('employeeFormModalTitle');
  const errorEl = document.getElementById('employeeFormError');

  const idInput = document.getElementById('employeeIdInput');
  const fullNameInput = document.getElementById('empFullNameInput');
  const workEmailInput = document.getElementById('empWorkEmailInput');
  const personalEmailInput = document.getElementById('empPersonalEmailInput');
  const phoneInput = document.getElementById('empPhoneInput');
  const dobInput = document.getElementById('empDobInput');
  const addressInput = document.getElementById('empAddressInput');
  const emergencyNameInput = document.getElementById('empEmergencyNameInput');
  const emergencyPhoneInput = document.getElementById('empEmergencyPhoneInput');
  const departmentSelect = document.getElementById('empDepartmentSelect');
  const designationSelect = document.getElementById('empDesignationSelect');
  const joiningDateInput = document.getElementById('empJoiningDateInput');
  const typeSelect = document.getElementById('empTypeSelect');
  const statusSelect = document.getElementById('empStatusSelect');
  const clientInput = document.getElementById('empClientInput');
  const managerInput = document.getElementById('empManagerInput');
  const locationInput = document.getElementById('empLocationInput');

  const phoneFeedbackEl = document.getElementById('empPhoneFeedback');
  const emergencyPhoneFeedbackEl = document.getElementById('empEmergencyPhoneFeedback');

  function sanitizeDigits(value) {
    return String(value ?? '').replace(/\D/g, '').slice(0, 10);
  }

  function validatePhoneField(inputEl, feedbackEl, { required, label }) {
    const raw = String(inputEl.value ?? '').trim();
    if (!raw && !required) {
      inputEl.classList.remove('is-invalid');
      return { valid: true, message: '' };
    }

    if (!/^\d{10}$/.test(raw)) {
      const digitCount = raw.replace(/\D/g, '').length;
      const message =
        digitCount === 0
          ? `${label} is required and must be exactly 10 numeric digits.`
          : `${label} must be exactly 10 numeric digits (currently ${digitCount}).`;
      feedbackEl.textContent = message;
      inputEl.classList.add('is-invalid');
      return { valid: false, message };
    }

    inputEl.classList.remove('is-invalid');
    return { valid: true, message: '' };
  }

  function bindNumericPhoneField(inputEl, feedbackEl, options) {
    const allowedControlKeys = new Set([
      'Backspace',
      'Delete',
      'Tab',
      'Escape',
      'Enter',
      'ArrowLeft',
      'ArrowRight',
      'ArrowUp',
      'ArrowDown',
      'Home',
      'End',
    ]);

    inputEl.addEventListener('keydown', (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || allowedControlKeys.has(event.key)) {
        return;
      }
      if (!/^\d$/.test(event.key)) {
        event.preventDefault();
        return;
      }
      const hasSelection = inputEl.selectionStart !== inputEl.selectionEnd;
      if (inputEl.value.length >= 10 && !hasSelection) {
        event.preventDefault();
      }
    });

    inputEl.addEventListener('paste', (event) => {
      event.preventDefault();
      const pastedText = event.clipboardData ? event.clipboardData.getData('text') : '';
      const start = inputEl.selectionStart ?? inputEl.value.length;
      const end = inputEl.selectionEnd ?? inputEl.value.length;
      const combined = `${inputEl.value.slice(0, start)}${pastedText}${inputEl.value.slice(end)}`;
      inputEl.value = sanitizeDigits(combined);
      validatePhoneField(inputEl, feedbackEl, options);
    });

    inputEl.addEventListener('input', () => {
      const cleaned = sanitizeDigits(inputEl.value);
      if (inputEl.value !== cleaned) {
        inputEl.value = cleaned;
      }
      if (inputEl.classList.contains('is-invalid') || cleaned.length === 10) {
        validatePhoneField(inputEl, feedbackEl, options);
      }
    });

    inputEl.addEventListener('blur', () => {
      validatePhoneField(inputEl, feedbackEl, options);
    });
  }

  const primaryPhoneRules = { required: true, label: 'Mobile phone' };
  const emergencyPhoneRules = { required: false, label: 'Emergency phone' };

  bindNumericPhoneField(phoneInput, phoneFeedbackEl, primaryPhoneRules);
  bindNumericPhoneField(emergencyPhoneInput, emergencyPhoneFeedbackEl, emergencyPhoneRules);

  emergencyPhoneInput.addEventListener('beforeinput', (event) => {
    if (event.inputType === 'insertText' && event.data !== null) {
      if (/\D/.test(event.data)) {
        event.preventDefault();
        return;
      }
      const start = emergencyPhoneInput.selectionStart ?? emergencyPhoneInput.value.length;
      const end = emergencyPhoneInput.selectionEnd ?? emergencyPhoneInput.value.length;
      const nextValue =
        emergencyPhoneInput.value.slice(0, start) +
        event.data +
        emergencyPhoneInput.value.slice(end);
      if (nextValue.length > 10) {
        event.preventDefault();
      }
    }
  });

  function syncDesignationOptions(departmentId, preferredDesignationId = null) {
    const deptDesignations = getDesignations(departmentId);
    const list = deptDesignations.length > 0 ? deptDesignations : getDesignations('ALL');

    populateSelect(
      designationSelect,
      list.map((desig) => ({ value: desig.id, label: desig.title })),
      { preserveValue: false }
    );

    if (preferredDesignationId && list.some((desig) => desig.id === preferredDesignationId)) {
      designationSelect.value = preferredDesignationId;
    }
  }

  function syncStaticOptions() {
    populateSelect(
      departmentSelect,
      getDepartments().map((dept) => ({ value: dept.id, label: `${dept.name} (${dept.code})` })),
      { preserveValue: true }
    );

    populateSelect(
      typeSelect,
      getEmploymentTypes().map((type) => ({ value: type, label: type })),
      { preserveValue: true }
    );

    populateSelect(
      statusSelect,
      getEmploymentStatuses().map((status) => ({ value: status, label: status })),
      { preserveValue: true }
    );
  }

  function open(employeeId = null) {
    syncStaticOptions();
    errorEl.classList.add('d-none');
    errorEl.textContent = '';
    phoneInput.classList.remove('is-invalid');
    emergencyPhoneInput.classList.remove('is-invalid');

    if (employeeId) {
      const emp = getEmployeeById(employeeId);
      if (!emp) return;

      modalTitleEl.textContent = `Edit Employee Profile · ${emp.employeeCode}`;
      idInput.value = emp.id;
      fullNameInput.value = emp.fullName;
      workEmailInput.value = emp.workEmail;
      personalEmailInput.value = emp.personalEmail || '';
      phoneInput.value = sanitizeDigits(emp.phone || '');
      dobInput.value = emp.dateOfBirth || '';
      addressInput.value = emp.address || '';
      emergencyNameInput.value = emp.emergencyContactName || '';
      emergencyPhoneInput.value = sanitizeDigits(emp.emergencyContactPhone || '');
      departmentSelect.value = emp.departmentId;
      syncDesignationOptions(emp.departmentId, emp.designationId);
      joiningDateInput.value = emp.joiningDate || '';
      typeSelect.value = emp.employmentType;
      statusSelect.value = emp.status;
      clientInput.value = emp.clientName || '';
      managerInput.value = emp.reportingManager || '';
      locationInput.value = emp.workLocation || '';
    } else {
      modalTitleEl.textContent = 'Add New Employee';
      formEl.reset();
      idInput.value = '';
      joiningDateInput.value = new Date().toISOString().slice(0, 10);
      statusSelect.value = 'Onboarding';
      typeSelect.value = 'Full-time';
      syncDesignationOptions(departmentSelect.value);
    }

    window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }

  departmentSelect.addEventListener('change', () => {
    syncDesignationOptions(departmentSelect.value);
  });

  formEl.addEventListener('submit', (event) => {
    event.preventDefault();
    errorEl.classList.add('d-none');

    const primaryCheck = validatePhoneField(phoneInput, phoneFeedbackEl, primaryPhoneRules);
    const emergencyCheck = validatePhoneField(
      emergencyPhoneInput,
      emergencyPhoneFeedbackEl,
      emergencyPhoneRules
    );

    if (!primaryCheck.valid || !emergencyCheck.valid) {
      errorEl.textContent = primaryCheck.valid ? emergencyCheck.message : primaryCheck.message;
      errorEl.classList.remove('d-none');
      return;
    }

    try {
      const saved = saveEmployee({
        id: idInput.value || null,
        fullName: fullNameInput.value,
        workEmail: workEmailInput.value,
        personalEmail: personalEmailInput.value,
        phone: phoneInput.value,
        dateOfBirth: dobInput.value,
        address: addressInput.value,
        emergencyContactName: emergencyNameInput.value,
        emergencyContactPhone: emergencyPhoneInput.value,
        departmentId: departmentSelect.value,
        designationId: designationSelect.value,
        joiningDate: joiningDateInput.value,
        employmentType: typeSelect.value,
        status: statusSelect.value,
        clientName: clientInput.value,
        reportingManager: managerInput.value,
        workLocation: locationInput.value,
      });

      window.bootstrap.Modal.getOrCreateInstance(modalEl).hide();
      onSaved(saved);
    } catch (error) {
      errorEl.textContent = error.message;
      errorEl.classList.remove('d-none');
    }
  });

  return { open };
}

async function bootstrapEmployeesModule() {
  try {
    await initEmployeesData();

    let directoryView;
    let profileView;
    let onboardingView;

    const refreshAllViews = () => {
      renderMetrics();
      directoryView.render();
      profileView.render();
      onboardingView.render();
    };

    const formModal = setupEmployeeFormModal({
      onSaved: (savedEmployee) => {
        profileView.selectEmployee(savedEmployee.id);
        refreshAllViews();
        showAlert(
          `Employee "${savedEmployee.fullName}" (${savedEmployee.employeeCode}) saved.`,
          'success'
        );
      },
    });

    const openProfileTabForEmployee = (employeeId, switchTab = false) => {
      profileView.selectEmployee(employeeId);
      if (switchTab) {
        const profilesTabEl = document.getElementById('tab-profiles');
        window.bootstrap.Tab.getOrCreateInstance(profilesTabEl).show();
      }
    };

    const sharedUiHelpers = {
      escapeHtml,
      getBadgeClass,
      getInitials,
      populateSelect,
      showAlert,
      onDataChanged: refreshAllViews,
      onOpenEmployeeForm: (employeeId) => formModal.open(employeeId),
      onSelectProfile: openProfileTabForEmployee,
    };

    directoryView = createEmployeeDirectoryView(sharedUiHelpers);
    profileView = createEmployeeProfileView(sharedUiHelpers);
    onboardingView = createOnboardingView(sharedUiHelpers);

    document
      .getElementById('btnAddEmployee')
      .addEventListener('click', () => formModal.open(null));

    refreshAllViews();
  } catch (error) {
    showAlert(
      `${error.message} Make sure you are serving this repository over a local HTTP server (not file://).`,
      'danger'
    );
  }
}

document.addEventListener('DOMContentLoaded', bootstrapEmployeesModule);
