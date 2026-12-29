import {
  initEssData,
  getEmployeeProfile,
  getAttendanceSummary,
  getLeaveBalance,
  getDocuments,
  getQuickLinks,
  getMetrics,
  getAttendanceRecords,
  getLeaveRequests,
  submitLeaveRequest,
} from '../../../services/ess-service.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function showAlert(message, variant = 'success') {
  const host = document.getElementById('essAlertHost');
  host.innerHTML = `
    <div class="alert alert-${escapeHtml(variant)} alert-dismissible fade show py-2 mb-0" role="alert">
      <span>${escapeHtml(message)}</span>
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>
  `;
}

function renderEmployeeProfile() {
  const employee = getEmployeeProfile();
  if (!employee) return;

  const container = document.getElementById('essEmployeeProfile');
  if (!container) return;

  container.innerHTML = `
    <div class="ess-profile-card">
      <div class="ess-profile-field">
        <div class="ess-profile-field-label">Full Name</div>
        <div class="ess-profile-field-value">${escapeHtml(employee.fullName)}</div>
      </div>
      <div class="ess-profile-field">
        <div class="ess-profile-field-label">Employee Code</div>
        <div class="ess-profile-field-value">${escapeHtml(employee.employeeCode)}</div>
      </div>
      <div class="ess-profile-field">
        <div class="ess-profile-field-label">Work Email</div>
        <div class="ess-profile-field-value">${escapeHtml(employee.workEmail)}</div>
      </div>
      <div class="ess-profile-field">
        <div class="ess-profile-field-label">Department</div>
        <div class="ess-profile-field-value">${escapeHtml(employee.departmentName)}</div>
      </div>
      <div class="ess-profile-field">
        <div class="ess-profile-field-label">Designation</div>
        <div class="ess-profile-field-value">${escapeHtml(employee.designationTitle)}</div>
      </div>
      <div class="ess-profile-field">
        <div class="ess-profile-field-label">Joining Date</div>
        <div class="ess-profile-field-value">${escapeHtml(employee.joiningDate)}</div>
      </div>
      <div class="ess-profile-field">
        <div class="ess-profile-field-label">Work Location</div>
        <div class="ess-profile-field-value">${escapeHtml(employee.workLocation)}</div>
      </div>
      <div class="ess-profile-field">
        <div class="ess-profile-field-label">Employment Type</div>
        <div class="ess-profile-field-value">${escapeHtml(employee.employmentType)}</div>
      </div>
      <div class="ess-profile-field">
        <div class="ess-profile-field-label">Status</div>
        <div class="ess-profile-field-value"><span class="ess-badge ess-badge--${String(employee.status).toLowerCase()}">${escapeHtml(employee.status)}</span></div>
      </div>
    </div>
  `;
}

function renderMetrics() {
  const metrics = getMetrics();
  const container = document.getElementById('essDashboardKpis');
  if (!container) return;
  const kpiDefs = [
    { label: 'Total Days', value: metrics.totalDays },
    { label: 'Present', value: metrics.present },
    { label: 'Absent', value: metrics.absent },
    { label: 'Late', value: metrics.late },
    { label: 'Half Day', value: metrics.halfDay },
    { label: 'On Leave', value: metrics.onLeave },
    { label: 'Leave Allocated', value: metrics.totalAllocated },
    { label: 'Leave Used', value: metrics.totalUsed },
    { label: 'Leave Pending', value: metrics.totalPending },
    { label: 'Leave Available', value: metrics.totalAvailable },
  ];
  container.innerHTML = kpiDefs
    .map(
      (kpi) =>
        `<div class="col-6 col-md-3 col-lg-2">
          <div class="ess-kpi-card p-3 h-100">
            <div class="ess-kpi-label mb-1">${escapeHtml(kpi.label)}</div>
            <div class="ess-kpi-value">${escapeHtml(kpi.value)}</div>
          </div>
        </div>`
    )
    .join('');
}

function renderAttendanceSummary() {
  const attendance = getAttendanceSummary();
  const container = document.getElementById('essAttendanceSummary');
  if (!container) return;

  if (!attendance) {
    container.innerHTML = '<p class="text-muted">No attendance data available.</p>';
    return;
  }

  container.innerHTML = `
    <div class="ess-list">
      <li class="interview-list-item d-flex justify-content-between align-items-center">
        <span><strong>Present</strong></span>
        <span class="badge bg-success">${escapeHtml(attendance.present)}</span>
      </li>
      <li class="interview-list-item d-flex justify-content-between align-items-center">
        <span><strong>Absent</strong></span>
        <span class="badge bg-danger">${escapeHtml(attendance.absent)}</span>
      </li>
      <li class="interview-list-item d-flex justify-content-between align-items-center">
        <span><strong>Late</strong></span>
        <span class="badge bg-warning text-dark">${escapeHtml(attendance.late)}</span>
      </li>
      <li class="interview-list-item d-flex justify-content-between align-items-center">
        <span><strong>Half Day</strong></span>
        <span class="badge bg-info text-dark">${escapeHtml(attendance.halfDay)}</span>
      </li>
      <li class="interview-list-item d-flex justify-content-between align-items-center">
        <span><strong>On Leave</strong></span>
        <span class="badge bg-secondary">${escapeHtml(attendance.onLeave)}</span>
      </li>
    </div>
  `;
}

function renderAttendanceRecords() {
  const container = document.getElementById('essAttendanceRecords');
  if (!container) return;
  const records = getAttendanceRecords();

  if (!records || records.length === 0) {
    container.innerHTML = '<p class="text-muted">No attendance records found.</p>';
    return;
  }

  // Sort by date descending
  const sorted = [...records].sort((a, b) => (a.attendanceDate || '').localeCompare(b.attendanceDate || '')).reverse();

  container.innerHTML = `
    <table class="table table-hover ess-table mb-0">
      <thead>
        <tr>
          <th>Date</th>
          <th>Check In</th>
          <th>Check Out</th>
          <th>Status</th>
          <th>Notes</th>
        </tr>
      </thead>
      <tbody>
        ${sorted
          .map(
            (rec) => `
            <tr>
              <td>${escapeHtml(rec.attendanceDate)}</td>
              <td>${escapeHtml(rec.checkIn) || '—'}</td>
              <td>${escapeHtml(rec.checkOut) || '—'}</td>
              <td><span class="ess-badge ess-badge--${String(rec.status).toLowerCase()}">${escapeHtml(rec.status)}</span></td>
              <td>${escapeHtml(rec.notes) || '—'}</td>
            </tr>`
          )
          .join('')}
      </tbody>
    </table>
  `;
}

function renderLeaveBalance() {
  const balance = getLeaveBalance();
  const container = document.getElementById('essLeaveBalance');
  if (!container) return;

  if (!balance) {
    container.innerHTML = '<p class="text-muted">No leave balance data available.</p>';
    return;
  }

  container.innerHTML = Object.entries(balance)
    .map(
      ([type, data]) =>
        `<li class="ess-list-item d-flex justify-content-between align-items-center">
          <span><strong>${escapeHtml(type.charAt(0).toUpperCase() + type.slice(1))}</strong></span>
          <span>Allocated: <strong>${escapeHtml(data.allocated)}</strong> | Used: <strong>${escapeHtml(data.used)}</strong> | Pending: <strong>${escapeHtml(data.pending)}</strong> | Available: <strong>${escapeHtml(data.available)}</strong></span>
        </li>`
    )
    .join('');
}

function renderLeaveRequests() {
  const container = document.getElementById('essLeaveRequests');
  if (!container) return;
  const requests = getLeaveRequests();

  if (!requests || requests.length === 0) {
    container.innerHTML = '<p class="text-muted">No leave requests found.</p>';
    return;
  }

  const sorted = [...requests].sort((a, b) => (b.createdDate || '').localeCompare(a.createdDate || ''));

  container.innerHTML = `
    <table class="table table-hover ess-table mb-0">
      <thead>
        <tr>
          <th>Leave From</th>
          <th>Leave To</th>
          <th>Type</th>
          <th>Status</th>
          <th>Notes</th>
          <th>Requested</th>
        </tr>
      </thead>
      <tbody>
        ${sorted
          .map(
            (req) => `
            <tr>
              <td>${escapeHtml(req.leaveFrom)}</td>
              <td>${escapeHtml(req.leaveTo)}</td>
              <td>${escapeHtml(req.type)}</td>
              <td><span class="ess-badge ess-badge--${String(req.status).toLowerCase()}">${escapeHtml(req.status)}</span></td>
              <td>${escapeHtml(req.notes) || '—'}</td>
              <td>${escapeHtml(req.createdDate)}</td>
            </tr>`
          )
          .join('')}
      </tbody>
    </table>
  `;
}

function renderDocuments() {
  const documents = getDocuments();
  const container = document.getElementById('essDocuments');
  if (!container) return;

  if (!documents.length) {
    container.innerHTML = '<p class="text-muted">No documents found.</p>';
    return;
  }

  container.innerHTML = documents
    .map(
      (doc) =>
        `<li class="ess-list-item d-flex justify-content-between align-items-center">
          <span><strong>${escapeHtml(doc.name)}</strong> (${escapeHtml(doc.category)})</span>
          <span class="ess-badge ess-badge--${String(doc.status).toLowerCase()}">${escapeHtml(doc.status)}</span>
        </li>`
    )
    .join('');
}

function renderQuickLinks() {
  const links = getQuickLinks();
  const container = document.getElementById('essQuickLinks');
  if (!container) return;

  if (!links.length) {
    container.innerHTML = '<p class="text-muted">No quick links configured.</p>';
    return;
  }

  container.innerHTML = links
    .map(
      (link) =>
        `<a href="${escapeHtml(link.href)}" class="ess-quick-link">
          <i class="bi ${escapeHtml(link.icon)}"></i>
          <span>${escapeHtml(link.label)}</span>
        </a>`
    )
    .join('');
}

async function init() {
  try {
    await initEssData();
    renderEmployeeProfile();
    renderMetrics();
    renderAttendanceSummary();
    renderAttendanceRecords();
    renderLeaveBalance();
    renderLeaveRequests();
    renderDocuments();
    renderQuickLinks();
  } catch (error) {
    showAlert(
      `${error.message} Make sure you are serving this repository over a local HTTP server (not file://).`,
      'danger'
    );
  }
}

document.addEventListener('DOMContentLoaded', init);

const leaveRequestForm = document.getElementById('essLeaveRequestForm');
if (leaveRequestForm) {
  leaveRequestForm.addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      const employee = getEmployeeProfile();
      submitLeaveRequest({
        employeeCode: employee?.employeeCode || '',
        leaveFrom: document.getElementById('essLeaveFrom').value,
        leaveTo: document.getElementById('essLeaveTo').value,
        type: document.getElementById('essLeaveType').value,
        notes: document.getElementById('essLeaveNotes').value,
      });
      leaveRequestForm.reset();
      renderLeaveRequests();
      renderLeaveBalance();
      showAlert('Leave request submitted successfully.', 'success');
    } catch (error) {
      showAlert(error.message, 'danger');
    }
  });
}
