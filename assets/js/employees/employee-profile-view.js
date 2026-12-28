import {
  getDocumentStatuses,
  getEmployeeById,
  getEmployees,
  updateEmployeeDocumentStatus,
} from '../../../services/employees-module-service.js';

export function createEmployeeProfileView({
  escapeHtml,
  getBadgeClass,
  getInitials,
  showAlert,
  onDataChanged,
  onOpenEmployeeForm,
}) {
  const searchInput = document.getElementById('profileSearchInput');
  const selectorListEl = document.getElementById('profileSelectorList');
  const detailContainerEl = document.getElementById('profileDetailContainer');

  let selectedEmployeeId = null;

  function renderSelectorList() {
    const employees = getEmployees({ search: searchInput.value });

    if (!selectedEmployeeId && employees.length > 0) {
      selectedEmployeeId = employees[0].id;
    }

    if (employees.length === 0) {
      selectorListEl.innerHTML =
        '<div class="small text-secondary text-center py-4">No employees match your filter.</div>';
      return;
    }

    selectorListEl.innerHTML = employees
      .map((emp) => {
        const isSelected = emp.id === selectedEmployeeId;
        return `
          <button
            type="button"
            class="emp-selector-item ${isSelected ? 'is-selected' : ''} js-select-profile-item"
            data-employee-id="${escapeHtml(emp.id)}"
          >
            <div class="d-flex justify-content-between align-items-start gap-2">
              <div>
                <div class="fw-semibold">${escapeHtml(emp.fullName)}</div>
                <div class="small text-secondary">${escapeHtml(emp.employeeCode)} · ${escapeHtml(
          emp.departmentName
        )}</div>
              </div>
              <span class="emp-badge ${getBadgeClass(emp.status)}">${escapeHtml(emp.status)}</span>
            </div>
          </button>
        `;
      })
      .join('');
  }

  function renderProfileDetail() {
    const employee = selectedEmployeeId ? getEmployeeById(selectedEmployeeId) : null;

    if (!employee) {
      detailContainerEl.innerHTML = `
        <div class="emp-subcard p-4 text-center text-secondary">
          Select an employee from the list to view their profile, employment details, and documents.
        </div>
      `;
      return;
    }

    const docStatuses = getDocumentStatuses();
    const docSummary = employee.documentSummary;

    const documentsRows =
      employee.documents && employee.documents.length > 0
        ? employee.documents
            .map((doc) => {
              const statusOptions = docStatuses
                .map(
                  (status) =>
                    `<option value="${escapeHtml(status)}"${status === doc.status ? ' selected' : ''}>${escapeHtml(
                      status
                    )}</option>`
                )
                .join('');

              return `
                <tr>
                  <td>
                    <div class="fw-medium">${escapeHtml(doc.name)}</div>
                    <div class="small text-secondary">${escapeHtml(doc.category)}</div>
                  </td>
                  <td class="small text-secondary">${escapeHtml(doc.updatedDate || '—')}</td>
                  <td>
                    <span class="emp-badge ${getBadgeClass(doc.status)}">${escapeHtml(doc.status)}</span>
                  </td>
                  <td style="min-width: 145px;">
                    <select
                      class="form-select form-select-sm js-doc-status-select"
                      data-employee-id="${escapeHtml(employee.id)}"
                      data-document-id="${escapeHtml(doc.id)}"
                      aria-label="Status for ${escapeHtml(doc.name)}"
                    >
                      ${statusOptions}
                    </select>
                  </td>
                </tr>
              `;
            })
            .join('')
        : '<tr><td colspan="4" class="text-center text-secondary py-3">No document records available.</td></tr>';

    detailContainerEl.innerHTML = `
      <div class="emp-subcard p-4 mb-4">
        <div class="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 pb-3 mb-3 border-bottom">
          <div class="d-flex align-items-center gap-3">
            <span class="emp-avatar emp-avatar--lg" aria-hidden="true">${escapeHtml(
              getInitials(employee.fullName)
            )}</span>
            <div>
              <div class="d-flex flex-wrap align-items-center gap-2">
                <h2 class="h5 fw-bold mb-0">${escapeHtml(employee.fullName)}</h2>
                <span class="emp-badge ${getBadgeClass(employee.status)}">${escapeHtml(employee.status)}</span>
              </div>
              <div class="small text-secondary">
                ${escapeHtml(employee.employeeCode)} · ${escapeHtml(employee.designationTitle)} · ${escapeHtml(
      employee.departmentName
    )}
              </div>
            </div>
          </div>
          <button
            type="button"
            class="btn btn-outline-primary btn-sm js-edit-selected-profile"
            data-employee-id="${escapeHtml(employee.id)}"
          >
            Edit Profile
          </button>
        </div>

        <div class="row g-4">
          <div class="col-md-6">
            <h3 class="h6 fw-bold text-uppercase text-secondary small mb-3">Personal &amp; Contact Details</h3>
            <dl class="row g-2 mb-0 small">
              <dt class="col-5 text-secondary">Work Email</dt>
              <dd class="col-7 mb-1 text-break">${escapeHtml(employee.workEmail)}</dd>

              <dt class="col-5 text-secondary">Personal Email</dt>
              <dd class="col-7 mb-1 text-break">${escapeHtml(employee.personalEmail || '—')}</dd>

              <dt class="col-5 text-secondary">Phone</dt>
              <dd class="col-7 mb-1">${escapeHtml(employee.phone || '—')}</dd>

              <dt class="col-5 text-secondary">Date of Birth</dt>
              <dd class="col-7 mb-1">${escapeHtml(employee.dateOfBirth || '—')}</dd>

              <dt class="col-5 text-secondary">Address</dt>
              <dd class="col-7 mb-1">${escapeHtml(employee.address || '—')}</dd>

              <dt class="col-5 text-secondary">Emergency Contact</dt>
              <dd class="col-7 mb-0">
                ${escapeHtml(employee.emergencyContactName || '—')}
                ${employee.emergencyContactPhone ? ` (${escapeHtml(employee.emergencyContactPhone)})` : ''}
              </dd>
            </dl>
          </div>

          <div class="col-md-6">
            <h3 class="h6 fw-bold text-uppercase text-secondary small mb-3">Employment Details</h3>
            <dl class="row g-2 mb-0 small">
              <dt class="col-5 text-secondary">Employee ID</dt>
              <dd class="col-7 mb-1 fw-semibold">${escapeHtml(employee.employeeCode)}</dd>

              <dt class="col-5 text-secondary">Joining Date</dt>
              <dd class="col-7 mb-1">${escapeHtml(employee.joiningDate)}</dd>

              <dt class="col-5 text-secondary">Department</dt>
              <dd class="col-7 mb-1">${escapeHtml(employee.departmentName)}</dd>

              <dt class="col-5 text-secondary">Designation</dt>
              <dd class="col-7 mb-1">${escapeHtml(employee.designationTitle)}</dd>

              <dt class="col-5 text-secondary">Employment Type</dt>
              <dd class="col-7 mb-1">${escapeHtml(employee.employmentType)}</dd>

              <dt class="col-5 text-secondary">Client / Unit</dt>
              <dd class="col-7 mb-1">${escapeHtml(employee.clientName || '—')}</dd>

              <dt class="col-5 text-secondary">Reporting Manager</dt>
              <dd class="col-7 mb-1">${escapeHtml(employee.reportingManager || '—')}</dd>

              <dt class="col-5 text-secondary">Work Location</dt>
              <dd class="col-7 mb-0">${escapeHtml(employee.workLocation || '—')}</dd>
            </dl>
          </div>
        </div>
      </div>

      <div class="emp-subcard p-4">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h3 class="h6 fw-bold mb-0">Employee Documents &amp; Verification Status</h3>
            <div class="small text-secondary">
              ${docSummary.verified} verified · ${docSummary.submitted} submitted · ${docSummary.pending} pending
            </div>
          </div>
        </div>
        <div class="table-responsive">
          <table class="table table-sm emp-table mb-0">
            <thead>
              <tr>
                <th>Document</th>
                <th>Last Updated</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>${documentsRows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function render() {
    renderSelectorList();
    renderProfileDetail();
  }

  function selectEmployee(employeeId) {
    selectedEmployeeId = employeeId;
    render();
  }

  function bindEvents() {
    searchInput.addEventListener('input', renderSelectorList);

    selectorListEl.addEventListener('click', (event) => {
      const btn = event.target.closest('.js-select-profile-item');
      if (!btn) return;
      selectEmployee(btn.dataset.employeeId);
    });

    detailContainerEl.addEventListener('click', (event) => {
      const editBtn = event.target.closest('.js-edit-selected-profile');
      if (editBtn && onOpenEmployeeForm) {
        onOpenEmployeeForm(editBtn.dataset.employeeId);
      }
    });

    detailContainerEl.addEventListener('change', (event) => {
      const selectEl = event.target.closest('.js-doc-status-select');
      if (!selectEl) return;

      try {
        const updated = updateEmployeeDocumentStatus(
          selectEl.dataset.employeeId,
          selectEl.dataset.documentId,
          selectEl.value
        );
        onDataChanged();
        showAlert(`Document status updated for ${updated.fullName}.`, 'success');
      } catch (error) {
        showAlert(error.message, 'danger');
        renderProfileDetail();
      }
    });
  }

  bindEvents();

  return {
    render,
    selectEmployee,
  };
}
