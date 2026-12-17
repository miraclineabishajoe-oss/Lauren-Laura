import {
  getJobOpenings,
  getJobOpeningById,
  getVacancyStatuses,
  saveJobOpening,
} from '../../../services/recruitment-service.js';

export function createJobOpeningsView({
  escapeHtml,
  getBadgeClass,
  populateSelect,
  showAlert,
  onDataChanged,
  onFilterPipelineByJob,
}) {
  const searchInput = document.getElementById('jobSearchInput');
  const statusFilter = document.getElementById('jobStatusFilter');
  const resetBtn = document.getElementById('btnResetJobFilters');
  const newJobFromTabBtn = document.getElementById('btnNewJobFromTab');
  const resultCount = document.getElementById('jobResultCount');
  const tableBody = document.getElementById('jobOpeningsTableBody');
  const emptyState = document.getElementById('jobOpeningsEmptyState');

  const formModalEl = document.getElementById('jobOpeningFormModal');
  const formEl = document.getElementById('jobOpeningForm');
  const formTitleEl = document.getElementById('jobOpeningFormModalTitle');
  const formErrorEl = document.getElementById('jobOpeningFormError');

  const idInput = document.getElementById('jobOpeningIdInput');
  const titleInput = document.getElementById('jobTitleInput');
  const departmentInput = document.getElementById('jobDepartmentInput');
  const clientInput = document.getElementById('jobClientInput');
  const locationInput = document.getElementById('jobLocationInput');
  const employmentTypeSelect = document.getElementById('jobEmploymentTypeSelect');
  const vacancyCountInput = document.getElementById('jobVacancyCountInput');
  const statusSelect = document.getElementById('jobStatusSelect');
  const experienceRangeInput = document.getElementById('jobExperienceRangeInput');
  const descriptionInput = document.getElementById('jobDescriptionInput');

  function syncStatusOptions() {
    const statuses = getVacancyStatuses();
    populateSelect(
      statusFilter,
      statuses.map((status) => ({ value: status, label: status })),
      { defaultOption: { value: 'ALL', label: 'All Vacancy Statuses' }, preserveValue: true }
    );
    populateSelect(
      statusSelect,
      statuses.map((status) => ({ value: status, label: status })),
      { preserveValue: true }
    );
  }

  function render() {
    syncStatusOptions();

    const openings = getJobOpenings({
      search: searchInput.value,
      status: statusFilter.value,
    });

    resultCount.textContent = `Showing ${openings.length} job opening${openings.length === 1 ? '' : 's'}`;

    if (openings.length === 0) {
      tableBody.innerHTML = '';
      emptyState.classList.remove('d-none');
      return;
    }

    emptyState.classList.add('d-none');

    tableBody.innerHTML = openings
      .map(
        (job) => `
          <tr>
            <td>
              <div class="fw-semibold">${escapeHtml(job.title)}</div>
              <div class="small text-secondary">${escapeHtml(job.code)} · Posted ${escapeHtml(job.postedDate)}</div>
            </td>
            <td>
              <div>${escapeHtml(job.department)}</div>
              <div class="small text-secondary">${escapeHtml(job.clientName)}</div>
            </td>
            <td>
              <div>${escapeHtml(job.location)}</div>
              <div class="small text-secondary">${escapeHtml(job.employmentType)} · ${escapeHtml(
          job.experienceRange
        )}</div>
            </td>
            <td><span class="fw-semibold">${escapeHtml(job.openingsCount)}</span></td>
            <td>
              <button
                type="button"
                class="btn btn-sm btn-link p-0 text-decoration-none js-view-job-pipeline"
                data-job-id="${escapeHtml(job.id)}"
              >
                ${escapeHtml(job.applicantCount)} applicant${job.applicantCount === 1 ? '' : 's'}
              </button>
            </td>
            <td>
              <span class="rec-badge ${getBadgeClass(job.status)}">${escapeHtml(job.status)}</span>
            </td>
            <td class="text-end text-nowrap">
              <button
                type="button"
                class="btn btn-sm btn-outline-primary js-edit-job"
                data-job-id="${escapeHtml(job.id)}"
              >
                Edit
              </button>
            </td>
          </tr>
        `
      )
      .join('');
  }

  function openFormModal(jobId = null) {
    syncStatusOptions();
    formErrorEl.classList.add('d-none');
    formErrorEl.textContent = '';

    if (jobId) {
      const job = getJobOpeningById(jobId);
      if (!job) return;
      formTitleEl.textContent = `Edit Job Opening · ${job.code}`;
      idInput.value = job.id;
      titleInput.value = job.title;
      departmentInput.value = job.department;
      clientInput.value = job.clientName || '';
      locationInput.value = job.location;
      employmentTypeSelect.value = job.employmentType || 'Full-time';
      vacancyCountInput.value = job.openingsCount;
      statusSelect.value = job.status;
      experienceRangeInput.value = job.experienceRange || '';
      descriptionInput.value = job.description || '';
    } else {
      formTitleEl.textContent = 'Create Job Opening';
      formEl.reset();
      idInput.value = '';
      vacancyCountInput.value = 1;
      employmentTypeSelect.value = 'Full-time';
      statusSelect.value = 'Open';
    }

    window.bootstrap.Modal.getOrCreateInstance(formModalEl).show();
  }

  function bindEvents() {
    searchInput.addEventListener('input', render);
    statusFilter.addEventListener('change', render);

    resetBtn.addEventListener('click', () => {
      searchInput.value = '';
      statusFilter.value = 'ALL';
      render();
    });

    newJobFromTabBtn.addEventListener('click', () => openFormModal(null));

    tableBody.addEventListener('click', (event) => {
      const editBtn = event.target.closest('.js-edit-job');
      if (editBtn) {
        openFormModal(editBtn.dataset.jobId);
        return;
      }

      const pipelineBtn = event.target.closest('.js-view-job-pipeline');
      if (pipelineBtn && onFilterPipelineByJob) {
        onFilterPipelineByJob(pipelineBtn.dataset.jobId);
      }
    });

    formEl.addEventListener('submit', (event) => {
      event.preventDefault();
      formErrorEl.classList.add('d-none');

      try {
        const saved = saveJobOpening({
          id: idInput.value || null,
          title: titleInput.value,
          department: departmentInput.value,
          clientName: clientInput.value,
          location: locationInput.value,
          employmentType: employmentTypeSelect.value,
          openingsCount: vacancyCountInput.value,
          status: statusSelect.value,
          experienceRange: experienceRangeInput.value,
          description: descriptionInput.value,
        });

        window.bootstrap.Modal.getOrCreateInstance(formModalEl).hide();
        onDataChanged();
        showAlert(`Job opening "${saved.title}" (${saved.code}) saved.`, 'success');
      } catch (error) {
        formErrorEl.textContent = error.message;
        formErrorEl.classList.remove('d-none');
      }
    });
  }

  bindEvents();

  return {
    render,
    openCreateModal: () => openFormModal(null),
  };
}
