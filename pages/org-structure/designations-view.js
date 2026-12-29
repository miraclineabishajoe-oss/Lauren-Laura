import {
  getDepartments,
  getDesignationById,
  getDesignations,
  getJobLevels,
  getOrgStatuses,
  saveDesignation,
  toggleDesignationStatus,
} from '../../../services/org-structure-service.js';

export function createDesignationsView({
  escapeHtml,
  getBadgeClass,
  populateSelect,
  showAlert,
  onDataChanged,
}) {
  const searchInput = document.getElementById('desigSearchInput');
  const deptFilter = document.getElementById('desigDeptFilter');
  const resetBtn = document.getElementById('btnResetDesigFilters');
  const addFromTabBtn = document.getElementById('btnAddDesigFromTab');
  const resultCount = document.getElementById('desigResultCount');
  const tableBody = document.getElementById('designationsTableBody');
  const emptyState = document.getElementById('designationsEmptyState');

  const modalEl = document.getElementById('designationFormModal');
  const formEl = document.getElementById('designationForm');
  const modalTitleEl = document.getElementById('designationFormModalTitle');
  const errorEl = document.getElementById('designationFormError');

  const idInput = document.getElementById('designationIdInput');
  const titleInput = document.getElementById('desigTitleInput');
  const deptSelect = document.getElementById('desigDepartmentSelect');
  const levelSelect = document.getElementById('desigLevelSelect');
  const statusSelect = document.getElementById('desigStatusSelect');
  const descriptionInput = document.getElementById('desigDescriptionInput');

  function syncSelectOptions() {
    const departments = getDepartments();
    const jobLevels = getJobLevels();
    const statuses = getOrgStatuses();

    populateSelect(
      deptFilter,
      departments.map((dept) => ({ value: dept.id, label: `${dept.name} (${dept.code})` })),
      { defaultOption: { value: 'ALL', label: 'All Departments' }, preserveValue: true }
    );

    populateSelect(
      deptSelect,
      departments.map((dept) => ({
        value: dept.id,
        label: `${dept.name} (${dept.code})${dept.status === 'Inactive' ? ' — Inactive' : ''}`,
      })),
      { preserveValue: true }
    );

    populateSelect(
      levelSelect,
      jobLevels.map((level) => ({ value: level, label: level })),
      { preserveValue: true }
    );

    populateSelect(
      statusSelect,
      statuses.map((status) => ({ value: status, label: status })),
      { preserveValue: true }
    );
  }

  function render() {
    syncSelectOptions();

    const designations = getDesignations({
      search: searchInput.value,
      departmentId: deptFilter.value,
    });

    resultCount.textContent = `Showing ${designations.length} designation${designations.length === 1 ? '' : 's'}`;

    if (designations.length === 0) {
      tableBody.innerHTML = '';
      emptyState.classList.remove('d-none');
      return;
    }

    emptyState.classList.add('d-none');

    tableBody.innerHTML = designations
      .map((desig) => {
        const nextActionLabel = desig.status === 'Active' ? 'Deactivate' : 'Activate';
        const nextBtnClass = desig.status === 'Active' ? 'btn-outline-secondary' : 'btn-outline-success';

        return `
          <tr>
            <td><div class="fw-semibold">${escapeHtml(desig.title)}</div></td>
            <td>
              <div class="fw-medium">${escapeHtml(desig.departmentName)}</div>
              <div class="small text-secondary">${escapeHtml(desig.departmentCode)}</div>
            </td>
            <td><span class="org-level-pill">${escapeHtml(desig.jobLevel)}</span></td>
            <td class="org-desc-cell small text-secondary">
              ${escapeHtml(desig.description || 'No description provided.')}
            </td>
            <td>
              <span class="org-badge ${getBadgeClass(desig.status)}">${escapeHtml(desig.status)}</span>
            </td>
            <td class="text-end text-nowrap">
              <button
                type="button"
                class="btn btn-sm ${nextBtnClass} me-1 js-toggle-desig-status"
                data-designation-id="${escapeHtml(desig.id)}"
              >
                ${nextActionLabel}
              </button>
              <button
                type="button"
                class="btn btn-sm btn-outline-primary js-edit-desig"
                data-designation-id="${escapeHtml(desig.id)}"
              >
                Edit
              </button>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function openFormModal(designationId = null) {
    syncSelectOptions();
    errorEl.classList.add('d-none');
    errorEl.textContent = '';

    if (designationId) {
      const desig = getDesignationById(designationId);
      if (!desig) return;
      modalTitleEl.textContent = `Edit Designation`;
      idInput.value = desig.id;
      titleInput.value = desig.title;
      deptSelect.value = desig.departmentId;
      levelSelect.value = desig.jobLevel;
      statusSelect.value = desig.status;
      descriptionInput.value = desig.description || '';
    } else {
      modalTitleEl.textContent = 'Add Designation';
      formEl.reset();
      idInput.value = '';
      statusSelect.value = 'Active';
      if (deptFilter.value !== 'ALL') {
        deptSelect.value = deptFilter.value;
      }
    }

    window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }

  function bindEvents() {
    searchInput.addEventListener('input', render);
    deptFilter.addEventListener('change', render);

    resetBtn.addEventListener('click', () => {
      searchInput.value = '';
      deptFilter.value = 'ALL';
      render();
    });

    addFromTabBtn.addEventListener('click', () => openFormModal(null));

    tableBody.addEventListener('click', (event) => {
      const editBtn = event.target.closest('.js-edit-desig');
      if (editBtn) {
        openFormModal(editBtn.dataset.designationId);
        return;
      }

      const toggleBtn = event.target.closest('.js-toggle-desig-status');
      if (toggleBtn) {
        try {
          const updated = toggleDesignationStatus(toggleBtn.dataset.designationId);
          onDataChanged();
          showAlert(`Designation "${updated.title}" marked ${updated.status}.`, 'success');
        } catch (error) {
          showAlert(error.message, 'danger');
        }
      }
    });

    formEl.addEventListener('submit', (event) => {
      event.preventDefault();
      errorEl.classList.add('d-none');

      try {
        const saved = saveDesignation({
          id: idInput.value || null,
          title: titleInput.value,
          departmentId: deptSelect.value,
          jobLevel: levelSelect.value,
          status: statusSelect.value,
          description: descriptionInput.value,
        });

        window.bootstrap.Modal.getOrCreateInstance(modalEl).hide();
        onDataChanged();
        showAlert(`Designation "${saved.title}" (${saved.departmentName}) saved.`, 'success');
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
    filterByDepartment: (departmentId) => {
      syncSelectOptions();
      deptFilter.value = departmentId;
      render();
    },
  };
}
