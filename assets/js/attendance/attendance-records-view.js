import {
  getAttendanceRecords,
  getAttendanceStatuses,
  getDepartmentsList,
} from '../../../services/attendance-service.js';

export function createAttendanceRecordsView({
  escapeHtml,
  getBadgeClass,
  populateSelect,
}) {
  const searchInput = document.getElementById('attSearchInput');
  const deptFilter = document.getElementById('attDeptFilter');
  const dateFilter = document.getElementById('attDateFilter');
  const statusFilter = document.getElementById('attStatusFilter');
  const resetBtn = document.getElementById('btnResetAttFilters');
  const recordCount = document.getElementById('attRecordCount');
  const tableBody = document.getElementById('attRecordsTableBody');
  const emptyState = document.getElementById('attRecordsEmptyState');

  function syncFilters() {
    populateSelect(
      deptFilter,
      getDepartmentsList().map((dept) => ({ value: dept.id, label: dept.name })),
      { defaultOption: { value: 'ALL', label: 'All Departments' }, preserveValue: true }
    );

    populateSelect(
      statusFilter,
      getAttendanceStatuses().map((status) => ({ value: status, label: status })),
      { defaultOption: { value: 'ALL', label: 'All Statuses' }, preserveValue: true }
    );
  }

  function render() {
    syncFilters();

    const records = getAttendanceRecords({
      search: searchInput.value,
      departmentId: deptFilter.value,
      date: dateFilter.value,
      status: statusFilter.value,
    });

    recordCount.textContent = `Showing ${records.length} record${records.length === 1 ? '' : 's'}`;

    if (records.length === 0) {
      tableBody.innerHTML = '';
      emptyState.classList.remove('d-none');
      return;
    }

    emptyState.classList.add('d-none');

    tableBody.innerHTML = records
      .map(
        (rec) => `
          <tr>
            <td>
              <div class="fw-semibold">${escapeHtml(rec.employeeName)}</div>
              <div class="small text-secondary">${escapeHtml(rec.employeeCode)}</div>
            </td>
            <td>${escapeHtml(rec.departmentName)}</td>
            <td>${escapeHtml(rec.attendanceDate)}</td>
            <td>${escapeHtml(rec.checkIn || '—')}</td>
            <td>${escapeHtml(rec.checkOut || '—')}</td>
            <td><span class="fw-medium">${escapeHtml(rec.workingHours)}</span></td>
            <td><span class="att-badge ${getBadgeClass(rec.status)}">${escapeHtml(rec.status)}</span></td>
          </tr>
        `
      )
      .join('');
  }

  searchInput.addEventListener('input', render);
  deptFilter.addEventListener('change', render);
  dateFilter.addEventListener('change', render);
  statusFilter.addEventListener('change', render);

  resetBtn.addEventListener('click', () => {
    searchInput.value = '';
    deptFilter.value = 'ALL';
    dateFilter.value = '';
    statusFilter.value = 'ALL';
    render();
  });

  return { render };
}
