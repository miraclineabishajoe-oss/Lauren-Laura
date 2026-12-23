import {
  initLeaveData,
  getStatuses,
  getRecords,
  getMetrics,
  getLeaveTypes,
  getBalances,
  getPendingApprovals,
  addLeaveRequest,
  updateLeaveRequest,
  cancelLeaveRequest,
  setLeaveStatus,
  addLeaveType,
  updateLeaveType,
  toggleLeaveTypeActive,
  importLeaveRows,
} from '../../../services/leave-service.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function alert(message) {
  window.alert(message);
}

function refresh() {
  renderDashboard();
  renderApplications();
  renderBalances();
  renderLeaveTypes();
  renderApprovals();
}

async function init() {
  await initLeaveData();
  populateFormSelects();
  refresh();
  attachEventListeners();
}

function populateFormSelects() {
  const employeeSelect = document.getElementById('applyEmployee');
  const typeSelect = document.getElementById('applyType');
  if (employeeSelect) {
    const records = getRecords();
    const codes = [...new Set(records.map((rec) => rec.employeeCode))];
    employeeSelect.innerHTML = codes
      .map((code) => `<option value="${escapeHtml(code)}">${escapeHtml(code)}</option>`)
      .join('');
  }
  if (typeSelect) {
    const types = getLeaveTypes();
    typeSelect.innerHTML = types
      .map((lt) => `<option value="${escapeHtml(lt.name)}">${escapeHtml(lt.name)}</option>`)
      .join('');
  }
}

function renderDashboard() {
  const container = document.getElementById('leave-dashboard-kpis');
  if (!container) return;
  const metrics = getMetrics();
  const kpiDefs = [
    { label: 'Total Leaves', value: metrics.totalLeaves },
    { label: 'Pending Approvals', value: metrics.pendingApprovals },
    { label: 'Approved Leaves', value: metrics.approvedLeaves },
    { label: 'Rejected Leaves', value: metrics.rejectedLeaves },
  ];
  container.innerHTML = kpiDefs
    .map(
      (kpi) =>
        `<div class="col-6 col-md-3">
          <div class="leave-kpi-card p-3 h-100">
            <div class="leave-kpi-label mb-1">${escapeHtml(kpi.label)}</div>
            <div class="leave-kpi-value">${escapeHtml(kpi.value)}</div>
          </div>
        </div>`
    )
    .join('');
}

function renderApplications() {
  const container = document.getElementById('leave-applications-body');
  if (!container) return;
  const rows = getRecords();
  const fragment = document.createDocumentFragment();
  rows.forEach((rec) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(rec.employeeName)}</td>
      <td>${escapeHtml(rec.leaveFrom)} to ${escapeHtml(rec.leaveTo)}</td>
      <td>${escapeHtml(rec.type)}</td>
      <td><span class="leave-badge leave-badge--${escapeHtml(String(rec.status).toLowerCase())}">${escapeHtml(rec.status)}</span></td>
      <td>
        ${rec.status === 'Pending'
          ? `<button type="button" class="btn btn-outline-primary btn-sm leave-edit-btn" data-id="${escapeHtml(rec.id)}">Edit</button>
           <button type="button" class="btn btn-outline-danger btn-sm leave-cancel-btn" data-id="${escapeHtml(rec.id)}">Cancel</button>`
          : '—'}
      </td>`;
    fragment.appendChild(tr);
  });
  container.innerHTML = '';
  container.appendChild(fragment);
  const countEl = document.getElementById('leave-applications-count');
  if (countEl) {
    countEl.textContent = `${rows.length} request${rows.length === 1 ? '' : 's'}`;
  }
}

function renderBalances() {
  const container = document.getElementById('leave-balances');
  if (!container) return;
  const items = getBalances();
  if (!items.length) {
    container.innerHTML = '<p class="text-muted">No leave records found.</p>';
    return;
  }
  container.innerHTML = items
    .map(
      (item) =>
        `<li class="leave-list-item">
          <strong>${escapeHtml(item.employeeCode)}</strong> — total: ${escapeHtml(item.totalLeaves)}, used: ${escapeHtml(item.approvedLeaves)}, pending: ${escapeHtml(item.pendingLeaves)}, available: ${escapeHtml(item.totalLeaves - item.approvedLeaves - item.pendingLeaves)}
        </li>`
    )
    .join('');
}

function renderLeaveTypes() {
  const container = document.getElementById('leave-leave-types');
  if (!container) return;
  const types = getLeaveTypes();
  if (!types.length) {
    container.innerHTML = '<p class="text-muted">No leave types configured.</p>';
    return;
  }
  container.innerHTML = types
    .map(
      (lt) =>
        `<li class="leave-list-item d-flex justify-content-between align-items-center">
          <span><strong>${escapeHtml(lt.name)}</strong> — ${escapeHtml(lt.allocationDays)} days — ${lt.active ? 'Active' : 'Inactive'}</span>
          <span>
            <button type="button" class="btn btn-outline-primary btn-sm leave-edit-type-btn" data-id="${escapeHtml(lt.id)}">Edit</button>
            <button type="button" class="btn btn-outline-secondary btn-sm leave-toggle-type-btn" data-id="${escapeHtml(lt.id)}">${lt.active ? 'Deactivate' : 'Activate'}</button>
          </span>
        </li>`
    )
    .join('');
}

function renderApprovals() {
  const container = document.getElementById('leave-approvals');
  if (!container) return;
  const pending = getPendingApprovals();
  if (!pending.length) {
    container.innerHTML = '<p class="text-muted">No pending approvals.</p>';
    return;
  }
  container.innerHTML = pending
    .map(
      (rec) => `<li class="leave-list-item">
        <strong>${escapeHtml(rec.employeeName)}</strong> — ${escapeHtml(rec.leaveFrom)} to ${escapeHtml(rec.leaveTo)} (${escapeHtml(rec.type)})
        <button type="button" class="btn btn-success btn-sm leave-approve-btn" data-id="${escapeHtml(rec.id)}">Approve</button>
        <button type="button" class="btn btn-danger btn-sm leave-reject-btn" data-id="${escapeHtml(rec.id)}">Reject</button>
      </li>`
    )
    .join('');
}

function attachEventListeners() {
  document.getElementById('btnGoToImportTab')?.addEventListener('click', () => {
    const input = document.getElementById('leaveCsvFileInput');
    if (input) input.click();
  });

  document.getElementById('leaveCsvFileInput')?.addEventListener('change', handleCsvFile);

  document.getElementById('btnApplyLeave')?.addEventListener('click', () => {
    const modalEl = document.getElementById('leaveFormModal');
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    modal.show();
  });

  const form = document.getElementById('leaveForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const idInput = document.getElementById('leaveFormIdInput');
      const payload = {
        employeeCode: document.getElementById('applyEmployee').value,
        type: document.getElementById('applyType').value,
        start: document.getElementById('applyStart').value,
        end: document.getElementById('applyEnd').value,
        halfDay: document.getElementById('applyHalfDay').checked,
        reason: document.getElementById('applyReason').value,
      };
      if (idInput.value) {
        try {
          updateLeaveRequest(idInput.value, payload);
          alert('Leave request updated.');
        } catch (err) {
          alert(err.message);
        }
      } else {
        try {
          addLeaveRequest(payload);
          alert('Leave request submitted.');
        } catch (err) {
          alert(err.message);
        }
      }
      form.reset();
      idInput.value = '';
      const modalEl = document.getElementById('leaveFormModal');
      const modal = bootstrap.Modal.getInstance(modalEl);
      if (modal) modal.hide();
      refresh();
    });
  }

  document.getElementById('leave-applications-body')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button.leave-edit-btn, button.leave-cancel-btn');
    if (!btn) return;
    const id = btn.dataset.id;
    if (btn.classList.contains('leave-edit-btn')) {
      openEditModal(id);
    } else {
      try {
        cancelLeaveRequest(id);
        alert('Leave request cancelled.');
      } catch (err) {
        alert(err.message);
      }
      refresh();
    }
  });

  document.getElementById('leave-leave-types')?.addEventListener('click', (e) => {
    const editBtn = e.target.closest('button.leave-edit-type-btn');
    const toggleBtn = e.target.closest('button.leave-toggle-type-btn');
    if (!editBtn && !toggleBtn) return;
    const id = editBtn ? editBtn.dataset.id : toggleBtn.dataset.id;
    if (editBtn) {
      const type = getLeaveTypes().find((lt) => lt.id === id);
      if (!type) return;
      const newName = window.prompt('Enter new leave type name:', type.name);
      const newAllocation = window.prompt('Enter allocation days:', String(type.allocationDays));
      if (newName === null || newAllocation === null) return;
      try {
        updateLeaveType(id, { name: newName.trim(), allocationDays: Number(newAllocation) });
        alert('Leave type updated.');
      } catch (err) {
        alert(err.message);
      }
    } else {
      try {
        toggleLeaveTypeActive(id);
        alert('Leave type status toggled.');
      } catch (err) {
        alert(err.message);
      }
    }
    refresh();
  });

  document.getElementById('btnAddLeaveType')?.addEventListener('click', () => {
    const name = window.prompt('Enter leave type name:');
    const allocation = window.prompt('Enter allocation days:', '5');
    if (name === null || allocation === null) return;
    try {
      addLeaveType({ name: name.trim(), allocationDays: Number(allocation) });
      alert('Leave type added.');
    } catch (err) {
      alert(err.message);
    }
    refresh();
  });

  document.getElementById('leave-approvals')?.addEventListener('click', (e) => {
    const approveBtn = e.target.closest('button.leave-approve-btn');
    const rejectBtn = e.target.closest('button.leave-reject-btn');
    if (!approveBtn && !rejectBtn) return;
    const id = approveBtn ? approveBtn.dataset.id : rejectBtn.dataset.id;
    if (approveBtn) {
      try {
        setLeaveStatus(id, 'Approved');
        alert('Leave request approved.');
      } catch (err) {
        alert(err.message);
      }
    } else {
      const reason = window.prompt('Rejection reason:');
      if (reason === null || reason.trim() === '') {
        alert('A rejection reason is required.');
        return;
      }
      try {
        setLeaveStatus(id, 'Rejected');
        alert('Leave request rejected.');
      } catch (err) {
        alert(err.message);
      }
    }
    refresh();
  });
}

async function loadEmployeeCodes() {
  const response = await fetch('data/employees-mock.json', { cache: 'no-store' });
  if (!response.ok) return new Set();
  const data = await response.json();
  return new Set((data.employees || []).map((emp) => emp.employeeCode));
}

function isValidIsoDate(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function parseCsvLine(line) {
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

function parseCsvFile(text) {
  const lines = String(text)
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length < 1) return { headers: [], rows: [] };
  const headers = parseCsvLine(lines[0]);
  const rows = [];
  for (let i = 1; i < lines.length; i += 1) {
    rows.push({ rowNumber: i + 1, values: parseCsvLine(lines[i]) });
  }
  return { headers, rows };
}

function validateCsvRow(values, headers, employeeCodes, existingRecords) {
  const get = (name) => {
    const idx = headers.indexOf(name);
    return idx === -1 ? '' : (values[idx] || '');
  };
  const row = {
    employeeCode: get('employee_code'),
    leaveFrom: get('leave_from'),
    leaveTo: get('leave_to'),
    type: get('type'),
    status: get('status'),
    notes: get('notes'),
    valid: true,
    errors: [],
  };
  if (!row.employeeCode || !employeeCodes.has(row.employeeCode)) row.errors.push('Unknown employee code.');
  if (!isValidIsoDate(row.leaveFrom) || !isValidIsoDate(row.leaveTo)) row.errors.push('Invalid leave dates (expected YYYY-MM-DD).');
  else if (row.leaveFrom > row.leaveTo) row.errors.push('Leave start date must be before or equal to end date.');
  if (!row.type) row.errors.push('Leave type is required.');
  else if (!getLeaveTypes().some((lt) => lt.name === row.type)) row.errors.push('Unknown leave type.');
  if (!['Pending', 'Approved', 'Rejected'].includes(row.status)) row.errors.push('Invalid status (Pending, Approved or Rejected).');
  if (row.employeeCode && isValidIsoDate(row.leaveFrom) && isValidIsoDate(row.leaveTo) && row.leaveFrom <= row.leaveTo) {
    const duplicate = existingRecords.some((rec) => rec.employeeCode === row.employeeCode && rec.leaveFrom === row.leaveFrom && rec.leaveTo === row.leaveTo);
    if (duplicate) row.errors.push('Duplicate record for employee and dates.');
  }
  if (row.errors.length > 0) row.valid = false;
  return row;
}

async function handleCsvFile(event) {
  const input = event.target;
  const file = input.files && input.files[0];
  if (!file) return;
  const text = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsText(file);
  });
  const { headers, rows } = parseCsvFile(text);
  const required = ['employee_code', 'leave_from', 'leave_to', 'type', 'status', 'notes'];
  const missingHeaders = required.filter((h) => !headers.includes(h));
  const previewDiv = document.getElementById('leaveCsvPreview');
  const summaryDiv = document.getElementById('leaveCsvSummary');
  const importBtn = document.getElementById('btnImportCsvConfirmed');
  if (missingHeaders.length > 0) {
    previewDiv.innerHTML = `<p class="text-danger">Missing required column(s): ${missingHeaders.join(', ')}</p>`;
    summaryDiv.innerHTML = '';
    importBtn.classList.add('d-none');
    return;
  }
  const employeeCodes = await loadEmployeeCodes();
  const existingRecords = getRecords();
  const parsed = rows.map((row) => validateCsvRow(row.values, headers, employeeCodes, existingRecords));
  const validRows = parsed.filter((row) => row.valid);
  const invalidCount = parsed.length - validRows.length;
  // Render preview
  const table = document.createElement('table');
  table.className = 'table table-sm leave-table mb-0';
  const thead = document.createElement('thead');
  thead.innerHTML = '<tr><th>Row</th><th>Data</th><th>Status</th><th>Errors</th></tr>';
  const tbody = document.createElement('tbody');
  parsed.forEach((row) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${escapeHtml(row.rowNumber)}</td><td>${escapeHtml([row.employeeCode, row.leaveFrom, row.leaveTo, row.type, row.status, row.notes].join(' | '))}</td><td>${row.valid ? 'Valid' : 'Invalid'}</td><td>${row.errors.map((e) => escapeHtml(e)).join('<br>') || '—'}</td>`;
    tbody.appendChild(tr);
  });
  table.appendChild(thead);
  table.appendChild(tbody);
  previewDiv.innerHTML = '';
  previewDiv.appendChild(table);
  summaryDiv.innerHTML = `<p>Rows: ${parsed.length} — Valid: ${validRows.length} — Failed: ${invalidCount}</p>`;
  importBtn.classList.remove('d-none');
  importBtn.onclick = async () => {
    try {
      const result = importLeaveRows(validRows);
      alert(`Imported ${result.importedCount} row(s). Skipped ${result.skipped} duplicate(s).`);
      importBtn.classList.add('d-none');
      summaryDiv.innerHTML = '';
      refresh();
    } catch (err) {
      alert(err.message);
    }
  };
}

function openEditModal(id) {
  const record = getRecords().find((rec) => rec.id === id);
  if (!record) return;
  const modalEl = document.getElementById('leaveFormModal');
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  document.getElementById('leaveFormIdInput').value = id;
  document.getElementById('applyEmployee').value = record.employeeCode;
  document.getElementById('applyType').value = record.type;
  document.getElementById('applyStart').value = record.leaveFrom;
  document.getElementById('applyEnd').value = record.leaveTo;
  document.getElementById('applyHalfDay').checked = false;
  document.getElementById('applyReason').value = record.notes || '';
  modal.show();
}

function downloadSampleCsv() {
  const csv = [
    'employee_code,leave_from,leave_to,type,status,notes',
    'EMP-2026-001,2027-01-10,2027-01-14,Casual,Pending,Sample casual leave',
    'EMP-2026-002,2027-02-01,2027-02-03,Sick,Approved,Sample sick leave',
    'EMP-2026-003,2027-03-01,2027-03-05,Maternity,Pending,Sample maternity leave',
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'leave-import-sample.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

document.getElementById('btnDownloadSampleCsv')?.addEventListener('click', downloadSampleCsv);

init();
