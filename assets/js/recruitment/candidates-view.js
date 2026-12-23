import {
  getCandidates,
  getCandidateById,
  getJobOpenings,
  getPipelineStages,
  saveCandidate,
  updateApplicationStatus,
} from '../../../services/recruitment-service.js';

export function createCandidatesView({
  escapeHtml,
  getBadgeClass,
  getInitials,
  populateSelect,
  showAlert,
  onDataChanged,
}) {
  const searchInput = document.getElementById('candidateSearchInput');
  const statusFilter = document.getElementById('candidateStatusFilter');
  const jobFilter = document.getElementById('candidateJobFilter');
  const resetBtn = document.getElementById('btnResetCandidateFilters');
  const resultCount = document.getElementById('candidateResultCount');
  const tableBody = document.getElementById('candidatesTableBody');
  const emptyState = document.getElementById('candidatesEmptyState');

  const detailModalEl = document.getElementById('candidateDetailModal');
  const detailCodeEl = document.getElementById('detailCandidateCode');
  const detailTitleEl = document.getElementById('candidateDetailTitle');
  const detailBodyEl = document.getElementById('candidateDetailBody');
  const editFromDetailBtn = document.getElementById('btnEditFromDetail');

  const formModalEl = document.getElementById('candidateFormModal');
  const formEl = document.getElementById('candidateForm');
  const formTitleEl = document.getElementById('candidateFormModalTitle');
  const formErrorEl = document.getElementById('candidateFormError');

  const idInput = document.getElementById('candidateIdInput');
  const nameInput = document.getElementById('candidateNameInput');
  const emailInput = document.getElementById('candidateEmailInput');
  const phoneInput = document.getElementById('candidatePhoneInput');
  const locationInput = document.getElementById('candidateLocationInput');
  const currentRoleInput = document.getElementById('candidateCurrentRoleInput');
  const expInput = document.getElementById('candidateExpInput');
  const jobSelect = document.getElementById('candidateJobSelect');
  const statusSelect = document.getElementById('candidateStatusSelect');
  const sourceSelect = document.getElementById('candidateSourceSelect');
  const skillsInput = document.getElementById('candidateSkillsInput');
  const notesInput = document.getElementById('candidateNotesInput');

  let activeDetailCandidateId = null;

  function syncFilterOptions() {
    const stages = getPipelineStages();
    const jobs = getJobOpenings();

    populateSelect(
      statusFilter,
      stages.map((stage) => ({ value: stage, label: stage })),
      { defaultOption: { value: 'ALL', label: 'All Statuses' }, preserveValue: true }
    );

    populateSelect(
      jobFilter,
      jobs.map((job) => ({ value: job.id, label: `${job.code} — ${job.title}` })),
      { defaultOption: { value: 'ALL', label: 'All Job Openings' }, preserveValue: true }
    );

    populateSelect(
      jobSelect,
      jobs.map((job) => ({ value: job.id, label: `${job.code} — ${job.title} (${job.status})` })),
      { preserveValue: true }
    );

    populateSelect(
      statusSelect,
      stages.map((stage) => ({ value: stage, label: stage })),
      { preserveValue: true }
    );
  }

  function render() {
    syncFilterOptions();

    const candidates = getCandidates({
      search: searchInput.value,
      status: statusFilter.value,
      jobOpeningId: jobFilter.value,
    });

    resultCount.textContent = `Showing ${candidates.length} candidate${candidates.length === 1 ? '' : 's'}`;

    if (candidates.length === 0) {
      tableBody.innerHTML = '';
      emptyState.classList.remove('d-none');
      return;
    }

    emptyState.classList.add('d-none');
    const stages = getPipelineStages();

    tableBody.innerHTML = candidates
      .map((candidate) => {
        const stageOptions = stages
          .map(
            (stage) =>
              `<option value="${escapeHtml(stage)}"${stage === candidate.status ? ' selected' : ''}>${escapeHtml(
                stage
              )}</option>`
          )
          .join('');

        return `
          <tr>
            <td>
              <div class="d-flex align-items-center gap-2">
                <span class="rec-avatar" aria-hidden="true">${escapeHtml(getInitials(candidate.fullName))}</span>
                <div>
                  <div class="fw-semibold">${escapeHtml(candidate.fullName)}</div>
                  <div class="small text-secondary">${escapeHtml(candidate.email)}</div>
                </div>
              </div>
            </td>
            <td>
              <div class="fw-medium">${escapeHtml(candidate.jobTitle)}</div>
              <div class="small text-secondary">${escapeHtml(candidate.jobCode)} · ${escapeHtml(
          candidate.clientName
        )}</div>
            </td>
            <td>
              <div>${escapeHtml(candidate.experienceYears)} yrs</div>
              <div class="small text-secondary">${escapeHtml(candidate.currentRole || '—')}</div>
            </td>
            <td><span class="small text-secondary">${escapeHtml(candidate.source)}</span></td>
            <td>
              <div class="d-flex flex-column gap-1">
                <span class="rec-badge ${getBadgeClass(candidate.status)} align-self-start">
                  ${escapeHtml(candidate.status)}
                </span>
                <select
                  class="form-select form-select-sm js-candidate-stage-select"
                  data-candidate-id="${escapeHtml(candidate.id)}"
                  aria-label="Update status for ${escapeHtml(candidate.fullName)}"
                >
                  ${stageOptions}
                </select>
              </div>
            </td>
            <td class="text-end text-nowrap">
              <button
                type="button"
                class="btn btn-sm btn-outline-secondary me-1 js-view-candidate"
                data-candidate-id="${escapeHtml(candidate.id)}"
              >
                View
              </button>
              <button
                type="button"
                class="btn btn-sm btn-outline-primary js-edit-candidate"
                data-candidate-id="${escapeHtml(candidate.id)}"
              >
                Edit
              </button>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function openDetailModal(candidateId) {
    const candidate = getCandidateById(candidateId);
    if (!candidate) return;

    activeDetailCandidateId = candidate.id;
    detailCodeEl.textContent = `${candidate.candidateCode} · Applied ${candidate.appliedDate}`;
    detailTitleEl.textContent = candidate.fullName;

    const skillsMarkup =
      candidate.skills && candidate.skills.length
        ? candidate.skills
            .map((skill) => `<span class="rec-skill-chip">${escapeHtml(skill)}</span>`)
            .join('')
        : '<span class="text-secondary small">No skills listed</span>';

    const stageOptions = getPipelineStages()
      .map(
        (stage) =>
          `<option value="${escapeHtml(stage)}"${stage === candidate.status ? ' selected' : ''}>${escapeHtml(
            stage
          )}</option>`
      )
      .join('');

    detailBodyEl.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 mb-3 border-bottom">
        <div class="d-flex align-items-center gap-3">
          <span class="rec-avatar">${escapeHtml(getInitials(candidate.fullName))}</span>
          <div>
            <div class="fw-semibold">${escapeHtml(candidate.currentRole || 'Candidate')}</div>
            <div class="small text-secondary">${escapeHtml(candidate.email)} · ${escapeHtml(
      candidate.phone || 'No phone'
    )}</div>
          </div>
        </div>
        <span class="rec-badge ${getBadgeClass(candidate.status)}">${escapeHtml(candidate.status)}</span>
      </div>

      <div class="row g-3 mb-3">
        <div class="col-sm-6">
          <div class="small text-secondary">Applied Job Opening</div>
          <div class="fw-semibold">${escapeHtml(candidate.jobTitle)} (${escapeHtml(candidate.jobCode)})</div>
        </div>
        <div class="col-sm-6">
          <div class="small text-secondary">Client / Business Unit</div>
          <div class="fw-semibold">${escapeHtml(candidate.clientName)}</div>
        </div>
        <div class="col-sm-4">
          <div class="small text-secondary">Location</div>
          <div>${escapeHtml(candidate.location || '—')}</div>
        </div>
        <div class="col-sm-4">
          <div class="small text-secondary">Experience</div>
          <div>${escapeHtml(candidate.experienceYears)} years</div>
        </div>
        <div class="col-sm-4">
          <div class="small text-secondary">Source</div>
          <div>${escapeHtml(candidate.source)}</div>
        </div>
      </div>

      <div class="mb-3">
        <div class="small text-secondary mb-1">Skills</div>
        <div>${skillsMarkup}</div>
      </div>

      <div class="mb-3">
        <div class="small text-secondary mb-1">Recruiter Notes</div>
        <div class="p-2 rounded bg-light border small">${escapeHtml(candidate.notes || 'No notes recorded.')}</div>
      </div>

      <div class="p-3 rounded border bg-light">
        <label for="detailStageSelect" class="form-label small fw-semibold mb-1">
          Update Application Stage
        </label>
        <div class="d-flex gap-2">
          <select id="detailStageSelect" class="form-select form-select-sm">${stageOptions}</select>
          <button type="button" id="btnApplyDetailStage" class="btn btn-sm btn-primary text-nowrap">
            Update Status
          </button>
        </div>
      </div>
    `;

    const applyStageBtn = document.getElementById('btnApplyDetailStage');
    const detailStageSelect = document.getElementById('detailStageSelect');
    applyStageBtn.addEventListener('click', async () => {
      try {
        const selectedStatus = detailStageSelect.value;
        let joiningDate = '';
        if (selectedStatus === 'Hired') {
          joiningDate = window.prompt('Joining date (YYYY-MM-DD):');
          if (joiningDate === null || !/^\d{4}-\d{2}-\d{2}$/.test(joiningDate.trim())) {
            return;
          }
          joiningDate = joiningDate.trim();
        }
        const updated = await updateApplicationStatus(candidate.id, selectedStatus, '', joiningDate);
        onDataChanged();
        openDetailModal(updated.id);
        showAlert(`${updated.fullName} moved to ${updated.status}.`, 'success');
      } catch (error) {
        showAlert(error.message, 'danger');
      }
    });

    window.bootstrap.Modal.getOrCreateInstance(detailModalEl).show();
  }

  function openFormModal(candidateId = null) {
    syncFilterOptions();
    formErrorEl.classList.add('d-none');
    formErrorEl.textContent = '';

    if (candidateId) {
      const candidate = getCandidateById(candidateId);
      if (!candidate) return;
      formTitleEl.textContent = `Edit Candidate · ${candidate.candidateCode}`;
      idInput.value = candidate.id;
      nameInput.value = candidate.fullName;
      emailInput.value = candidate.email;
      phoneInput.value = candidate.phone || '';
      locationInput.value = candidate.location || '';
      currentRoleInput.value = candidate.currentRole || '';
      expInput.value = candidate.experienceYears ?? 0;
      jobSelect.value = candidate.jobOpeningId;
      statusSelect.value = candidate.status;
      sourceSelect.value = candidate.source || 'Portal';
      skillsInput.value = (candidate.skills || []).join(', ');
      notesInput.value = candidate.notes || '';
    } else {
      formTitleEl.textContent = 'Add New Candidate';
      formEl.reset();
      idInput.value = '';
      expInput.value = 0;
      statusSelect.value = 'Applied';
      sourceSelect.value = 'Portal';
    }

    window.bootstrap.Modal.getOrCreateInstance(formModalEl).show();
  }

  function bindEvents() {
    searchInput.addEventListener('input', render);
    statusFilter.addEventListener('change', render);
    jobFilter.addEventListener('change', render);

    resetBtn.addEventListener('click', () => {
      searchInput.value = '';
      statusFilter.value = 'ALL';
      jobFilter.value = 'ALL';
      render();
    });

    tableBody.addEventListener('click', (event) => {
      const viewBtn = event.target.closest('.js-view-candidate');
      if (viewBtn) {
        openDetailModal(viewBtn.dataset.candidateId);
        return;
      }

      const editBtn = event.target.closest('.js-edit-candidate');
      if (editBtn) {
        openFormModal(editBtn.dataset.candidateId);
      }
    });

    tableBody.addEventListener('change', async (event) => {
      const stageSelect = event.target.closest('.js-candidate-stage-select');
      if (!stageSelect) return;

      try {
        const selectedStatus = stageSelect.value;
        let joiningDate = '';
        if (selectedStatus === 'Hired') {
          joiningDate = window.prompt('Joining date (YYYY-MM-DD):');
          if (joiningDate === null || !/^\d{4}-\d{2}-\d{2}$/.test(joiningDate.trim())) {
            return;
          }
          joiningDate = joiningDate.trim();
        }
        const updated = await updateApplicationStatus(stageSelect.dataset.candidateId, selectedStatus, '', joiningDate);
        onDataChanged();
        showAlert(`${updated.fullName} updated to "${updated.status}".`, 'success');
      } catch (error) {
        showAlert(error.message, 'danger');
        render();
      }
    });

    editFromDetailBtn.addEventListener('click', () => {
      if (!activeDetailCandidateId) return;
      window.bootstrap.Modal.getOrCreateInstance(detailModalEl).hide();
      openFormModal(activeDetailCandidateId);
    });

    formEl.addEventListener('submit', (event) => {
      event.preventDefault();
      formErrorEl.classList.add('d-none');

      try {
        const saved = saveCandidate({
          id: idInput.value || null,
          fullName: nameInput.value,
          email: emailInput.value,
          phone: phoneInput.value,
          location: locationInput.value,
          currentRole: currentRoleInput.value,
          experienceYears: expInput.value,
          jobOpeningId: jobSelect.value,
          status: statusSelect.value,
          source: sourceSelect.value,
          skills: skillsInput.value,
          notes: notesInput.value,
        });

        window.bootstrap.Modal.getOrCreateInstance(formModalEl).hide();
        onDataChanged();
        showAlert(`Candidate "${saved.fullName}" saved.`, 'success');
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
    openDetailModal,
  };
}
