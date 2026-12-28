import {
  getAttendanceDashboardMetrics,
  getReferenceDate,
  initAttendanceData,
} from '../../../services/attendance-service.js';
import { createAttendanceRecordsView } from './attendance-records-view.js';
import { createAttendanceCalendarView } from './attendance-calendar-view.js';
import { createAttendanceImportView } from './attendance-import-view.js';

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
  return `att-badge--${slug}`;
}

function populateSelect(selectEl, options, { defaultOption = null, preserveValue = false } = {}) {
  const previousValue = preserveValue ? selectEl.value : '';
  const items = [];
  if (defaultOption) items.push(defaultOption);
  items.push(...options);

  selectEl.innerHTML = items
    .map((opt) => `<option value="${escapeHtml(opt.value)}">${escapeHtml(opt.label)}</option>`)
    .join('');

  if (preserveValue && items.some((opt) => opt.value === previousValue)) {
    selectEl.value = previousValue;
  }
}

function renderMetrics() {
  const metrics = getAttendanceDashboardMetrics();
  document.getElementById('attRefDateLabel').textContent = getReferenceDate();
  document.getElementById('kpiTotalEmployees').textContent = metrics.totalEmployees;
  document.getElementById('kpiPresentToday').textContent = metrics.presentToday;
  document.getElementById('kpiAbsentToday').textContent = metrics.absentToday;
  document.getElementById('kpiLateArrivals').textContent = metrics.lateArrivals;
  document.getElementById('kpiOnLeave').textContent = metrics.onLeave;
}

function showAlert(message, variant = 'success') {
  const host = document.getElementById('attendanceAlertHost');
  host.innerHTML = `
    <div class="alert alert-${escapeHtml(variant)} alert-dismissible fade show py-2 mb-0" role="alert">
      <span>${escapeHtml(message)}</span>
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>
  `;
}

async function bootstrapAttendanceModule() {
  try {
    await initAttendanceData();

    let recordsView;
    let calendarView;
    let importView;

    const refreshAllViews = () => {
      renderMetrics();
      recordsView.render();
      calendarView.render();
      importView.render();
    };

    const sharedHelpers = {
      escapeHtml,
      getBadgeClass,
      populateSelect,
      showAlert,
      onDataChanged: refreshAllViews,
    };

    recordsView = createAttendanceRecordsView(sharedHelpers);
    calendarView = createAttendanceCalendarView(sharedHelpers);
    importView = createAttendanceImportView(sharedHelpers);

    document.getElementById('btnGoToImportTab').addEventListener('click', () => {
      window.bootstrap.Tab.getOrCreateInstance(document.getElementById('tab-import')).show();
    });

    refreshAllViews();
  } catch (error) {
    showAlert(
      `${error.message} Make sure you are serving this repository over a local HTTP server (not file://).`,
      'danger'
    );
  }
}

document.addEventListener('DOMContentLoaded', bootstrapAttendanceModule);
