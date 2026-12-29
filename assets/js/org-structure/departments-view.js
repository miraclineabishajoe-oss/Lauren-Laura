import {
  getDepartments,
  getDepartmentById,
  getOrgStatuses,
  saveDepartment,
  toggleDepartmentStatus,
} from '../../../services/org-structure-service.js';

export function createDepartmentsView({
  escapeHtml,
  getBadgeClass,
  populateSelect,
  showAlert,
  onDataChanged,
  onFilterDesignationsByDept,
}) {
  const searchInput = document.getElementById('deptSearchInput');
  const statusFilter = document.getElementById('deptStatusFilter');
  const resetBtn = document.getElementById('btnResetDeptFilters');
  const addFromTabBtn = document.getElementById('btnAddDeptFromTab');
  const resultCount = document.getElementById('deptResultCount');
  const tableBody = document.getElementById('departmentsTableBody');
  const emptyState = document.getElementById('departmentsEmptyState');

  const modalEl = document.getElementById('departmentFormModal');
  const formEl = document.getElementById('departmentForm');
  const modalTitleEl = document.getElementById('departmentFormModalTitle');
  const errorEl = document.getElementById('departmentFormError');

  const idInput = document.getElementById('departmentIdInput');
  const codeInput = document.getElementById('deptCodeInput');
  const nameInput = document.getElementById('deptNameInput');
  const headInput = document.getElementById('deptHeadInput');
  const statusSelect = document.getElementById('deptStatusSelect');
  const descriptionInput = document.getElementById('deptDescriptionInput');

  function syncStatusOptions() {
    const statuses = getOrgStatuses();
    populateSelect(
      statusFilter,
      statuses.map((status) => ({ value: status, label: status })),
      { defaultOption: { value: 'ALL', label: 'All Statuses' }, preserveValue: true }
    );
    populateSelect(
      statusSelect,
      statuses.map((status) => ({ value: status, label: status })),
      { preserveValue: true }
    );
  }

  function render() {
    syncStatusOptions();

    const departments = getDepartments({
      search: searchInput.value,
      status: statusFilter.value,
    });

    resultCount.textContent = `Showing ${departments.length} department${departments.length === 1 ? '' : 's'}`;

    if (departments.length === 0) {
      tableBody.innerHTML = '';
      emptyState.classList.remove('d-none');
      return;
    }

    emptyState.classList.add('d-none');

    tableBody.innerHTML = departments
      .map((dept) => {
        const nextActionLabel = dept.status === 'Active' ? 'Deactivate' : 'Activate';
        const nextBtnClass = dept.status === 'Active' ? 'btn-outline-secondary' : 'btn-outline-success';

        return `
          <tr>
            <td><span class="org-code-pill">${escapeHtml(dept.code)}</span></td>
            <td>
              <div class="fw-semibold">${escapeHtml(dept.name)}</div>
              <button
                type="button"
                class="btn btn-link btn-sm p-0 text-decoration-none js-view-dept-designations"
                data-department-id="${escapeHtml(dept.id)}"
              >
                ${escapeHtml(dept.designationCount)} designation${dept.designationCount === 1 ? '' : 's'}
              </button>
            </td>
            <td>${escapeHtml(dept.head)}</td>
            <td class="org-desc-cell small text-secondary">
              ${escapeHtml(dept.description || 'No description provided.')}
            </td>
            <td><span class="fw-semibold">${escapeHtml(dept.employeeCount)}</span></td>
            <td>
              <span class="org-badge ${getBadgeClass(dept.status)}">${escapeHtml(dept.status)}</span>
            </td>
            <td class="text-end text-nowrap">
              <button
                type="button"
                class="btn btn-sm ${nextBtnClass} me-1 js-toggle-dept-status"
                data-department-id="${escapeHtml(dept.id)}"
              >
                ${nextActionLabel}
              </button>
              <button
                type="button"
                class="btn btn-sm btn-outline-primary js-edit-dept"
                data-department-id="${escapeHtml(dept.id)}"
              >
                Edit
              </button>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function openFormModal(departmentId = null) {
    syncStatusOptions();
    errorEl.classList.add('d-none');
    errorEl.textContent = '';

    if (departmentId) {
      const dept = getDepartmentById(departmentId);
      if (!dept) return;
      modalTitleEl.textContent = `Edit Department · ${dept.code}`;
      idInput.value = dept.id;
      codeInput.value = dept.code;
      nameInput.value = dept.name;
      headInput.value = dept.head;
      statusSelect.value = dept.status;
      descriptionInput.value = dept.description || '';
    } else {
      modalTitleEl.textContent = 'Add Department';
      formEl.reset();
      idInput.value = '';
      statusSelect.value = 'Active';
    }

    window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }

  function bindEvents() {
    searchInput.addEventListener('input', render);
    statusFilter.addEventListener('change', render);

    resetBtn.addEventListener('click', () => {
      searchInput.value = '';
      statusFilter.value = 'ALL';
      render();
    });

    addFromTabBtn.addEventListener('click', () => openFormModal(null));

    tableBody.addEventListener('click', (event) => {
      const editBtn = event.target.closest('.js-edit-dept');
      if (editBtn) {
        openFormModal(editBtn.dataset.departmentId);
        return;
      }

      const toggleBtn = event.target.closest('.js-toggle-dept-status');
      if (toggleBtn) {
        try {
          const updated = toggleDepartmentStatus(toggleBtn.dataset.departmentId);
          onDataChanged();
          showAlert(`Department "${updated.name}" marked ${updated.status}.`, 'success');
        } catch (error) {
          showAlert(error.message, 'danger');
        }
        return;
      }

      const viewDesigsBtn = event.target.closest('.js-view-dept-designations');
      if (viewDesigsBtn && onFilterDesignationsByDept) {
        onFilterDesignationsByDept(viewDesigsBtn.dataset.departmentId);
      }
    });

    formEl.addEventListener('submit', (event) => {
      event.preventDefault();
      errorEl.classList.add('d-none');

      try {
        const saved = saveDepartment({
          id: idInput.value || null,
          code: codeInput.value,
          name: nameInput.value,
          head: headInput.value,
          status: statusSelect.value,
          description: descriptionInput.value,
        });

        window.bootstrap.Modal.getOrCreateInstance(modalEl).hide();
        onDataChanged();
        showAlert(`Department "${saved.name}" (${saved.code}) saved.`, 'success');
      } catch (error) {
        errorEl.textContent = error.message;
        errorEl.classList.remove('d-none');
      }
    });
  }

  bindEvents();

  return {
    render,
    openCreateModal: () => openFormModal(null),
  };
}
