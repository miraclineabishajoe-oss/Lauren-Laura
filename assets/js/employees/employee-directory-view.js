import {
  getDepartments,
  getEmployees,
  getEmploymentStatuses,
} from '../../../services/employees-module-service.js';

export function createEmployeeDirectoryView({
  escapeHtml,
  getBadgeClass,
  getInitials,
  populateSelect,
  onSelectProfile,
  onOpenEmployeeForm,
}) {
  const searchInput = document.getElementById('directorySearchInput');
  const deptFilter = document.getElementById('directoryDeptFilter');
  const statusFilter = document.getElementById('directoryStatusFilter');
  const resetBtn = document.getElementById('btnResetDirectoryFilters');
  const resultCount = document.getElementById('directoryResultCount');
  const tableBody = document.getElementById('directoryTableBody');
  const emptyState = document.getElementById('directoryEmptyState');

  function syncFilterOptions() {
    const departments = getDepartments();
    const statuses = getEmploymentStatuses();

    populateSelect(
      deptFilter,
      departments.map((dept) => ({ value: dept.id, label: dept.name })),
      { defaultOption: { value: 'ALL', label: 'All Departments' }, preserveValue: true }
    );

    populateSelect(
      statusFilter,
      statuses.map((status) => ({ value: status, label: status })),
      { defaultOption: { value: 'ALL', label: 'All Statuses' }, preserveValue: true }
    );
  }

  function render() {
    syncFilterOptions();

    const employees = getEmployees({
      search: searchInput.value,
      departmentId: deptFilter.value,
      status: statusFilter.value,
    });

    resultCount.textContent = `Showing ${employees.length} employee${employees.length === 1 ? '' : 's'}`;

    if (employees.length === 0) {
      tableBody.innerHTML = '';
      emptyState.classList.remove('d-none');
      return;
    }

    emptyState.classList.add('d-none');

    tableBody.innerHTML = employees
      .map((emp) => {
        const progress = emp.onboardingProgress;
        return `
          <tr>
            <td>
              <div class="d-flex align-items-center gap-2">
                <span class="emp-avatar" aria-hidden="true">${escapeHtml(getInitials(emp.fullName))}</span>
                <div>
                  <div class="fw-semibold">${escapeHtml(emp.fullName)}</div>
                  <div class="small text-secondary">${escapeHtml(emp.employeeCode)} · ${escapeHtml(
          emp.workEmail
        )}</div>
                </div>
              </div>
            </td>
            <td>
              <div class="fw-medium">${escapeHtml(emp.designationTitle)}</div>
              <div class="small text-secondary">${escapeHtml(emp.departmentName)} · ${escapeHtml(
          emp.clientName
        )}</div>
            </td>
            <td>
              <div>${escapeHtml(emp.employmentType)}</div>
              <div class="small text-secondary">Joined ${escapeHtml(emp.joiningDate)} · ${escapeHtml(
          emp.workLocation
        )}</div>
            </td>
            <td style="min-width: 155px;">
              <div class="d-flex justify-content-between small mb-1">
                <span class="text-secondary">${progress.completed}/${progress.total} tasks</span>
                <span class="fw-semibold">${progress.percent}%</span>
              </div>
              <div class="emp-progress" role="progressbar" aria-valuenow="${progress.percent}" aria-valuemin="0" aria-valuemax="100">
                <div class="emp-progress-bar h-100" style="width: ${progress.percent}%"></div>
              </div>
            </td>
            <td>
              <span class="emp-badge ${getBadgeClass(emp.status)}">${escapeHtml(emp.status)}</span>
            </td>
            <td class="text-end text-nowrap">
              <button
                type="button"
                class="btn btn-sm btn-outline-secondary me-1 js-view-employee-profile"
                data-employee-id="${escapeHtml(emp.id)}"
              >
                View Profile
              </button>
              <button
                type="button"
                class="btn btn-sm btn-outline-primary js-edit-employee"
                data-employee-id="${escapeHtml(emp.id)}"
              >
                Edit
              </button>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function bindEvents() {
    searchInput.addEventListener('input', render);
    deptFilter.addEventListener('change', render);
    statusFilter.addEventListener('change', render);

    resetBtn.addEventListener('click', () => {
      searchInput.value = '';
      deptFilter.value = 'ALL';
      statusFilter.value = 'ALL';
      render();
    });

    tableBody.addEventListener('click', (event) => {
      const viewBtn = event.target.closest('.js-view-employee-profile');
      if (viewBtn && onSelectProfile) {
        onSelectProfile(viewBtn.dataset.employeeId, true);
        return;
      }

      const editBtn = event.target.closest('.js-edit-employee');
      if (editBtn && onOpenEmployeeForm) {
        onOpenEmployeeForm(editBtn.dataset.employeeId);
      }
    });
  }

  bindEvents();

  return {
    render,
  };
}
