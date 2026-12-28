import {
  initOrgStructureData,
  getOrgMetrics,
} from '../../../services/org-structure-service.js';
import { createDepartmentsView } from './departments-view.js';
import { createDesignationsView } from './designations-view.js';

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
  return `org-badge--${slug}`;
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
  const metrics = getOrgMetrics();
  document.getElementById('kpiTotalDepartments').textContent = metrics.totalDepartments;
  document.getElementById('kpiActiveDepartments').textContent = metrics.activeDepartments;
  document.getElementById('kpiTotalDesignations').textContent = metrics.totalDesignations;
  document.getElementById('kpiAssociatedEmployees').textContent = metrics.associatedEmployees;
}

function showAlert(message, variant = 'success') {
  const host = document.getElementById('orgAlertHost');
  host.innerHTML = `
    <div class="alert alert-${escapeHtml(variant)} alert-dismissible fade show py-2 mb-0" role="alert">
      <span>${escapeHtml(message)}</span>
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>
  `;
}

async function bootstrapOrgStructureModule() {
  try {
    await initOrgStructureData();

    let departmentsView;
    let designationsView;

    const refreshAllViews = () => {
      renderMetrics();
      departmentsView.render();
      designationsView.render();
    };

    const sharedUiHelpers = {
      escapeHtml,
      getBadgeClass,
      populateSelect,
      showAlert,
      onDataChanged: refreshAllViews,
    };

    designationsView = createDesignationsView(sharedUiHelpers);

    departmentsView = createDepartmentsView({
      ...sharedUiHelpers,
      onFilterDesignationsByDept: (departmentId) => {
        designationsView.filterByDepartment(departmentId);
        const desigTabEl = document.getElementById('tab-designations');
        window.bootstrap.Tab.getOrCreateInstance(desigTabEl).show();
      },
    });

    document
      .getElementById('btnNewDepartment')
      .addEventListener('click', () => departmentsView.openCreateModal());
    document
      .getElementById('btnNewDesignation')
      .addEventListener('click', () => designationsView.openCreateModal());

    refreshAllViews();
  } catch (error) {
    showAlert(
      `${error.message} Make sure you are serving this repository over a local HTTP server (not file://).`,
      'danger'
    );
  }
}

document.addEventListener('DOMContentLoaded', bootstrapOrgStructureModule);
