import {
  getJobOpenings,
  getPipelineStages,
  getPipelineSummary,
  updateApplicationStatus,
} from '../../../services/recruitment-service.js';

export function createPipelineView({
  escapeHtml,
  getBadgeClass,
  populateSelect,
  showAlert,
  onDataChanged,
  onOpenCandidateDetail,
}) {
  const searchInput = document.getElementById('pipelineSearchInput');
  const jobFilter = document.getElementById('pipelineJobFilter');
  const resetBtn = document.getElementById('btnResetPipelineFilters');
  const boardEl = document.getElementById('pipelineBoard');

  function syncJobFilter() {
    const jobs = getJobOpenings();
    populateSelect(
      jobFilter,
      jobs.map((job) => ({ value: job.id, label: `${job.code} — ${job.title}` })),
      { defaultOption: { value: 'ALL', label: 'All Job Openings' }, preserveValue: true }
    );
  }

  function render() {
    syncJobFilter();

    const stages = getPipelineStages();
    const summary = getPipelineSummary({
      search: searchInput.value,
      jobOpeningId: jobFilter.value,
    });

    boardEl.innerHTML = summary
      .map((column) => {
        const cardsMarkup =
          column.candidates.length > 0
            ? column.candidates
                .map((candidate) => {
                  const stageOptions = stages
                    .map(
                      (stage) =>
                        `<option value="${escapeHtml(stage)}"${
                          stage === candidate.status ? ' selected' : ''
                        }>${escapeHtml(stage)}</option>`
                    )
                    .join('');

                  return `
                    <article class="rec-pipeline-card">
                      <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
                        <button
                          type="button"
                          class="btn btn-link p-0 text-start text-decoration-none rec-pipeline-card-title js-pipeline-view-candidate"
                          data-candidate-id="${escapeHtml(candidate.id)}"
                        >
                          ${escapeHtml(candidate.fullName)}
                        </button>
                        <span class="small text-secondary">${escapeHtml(candidate.experienceYears)}y</span>
                      </div>
                      <div class="small text-secondary mb-1">${escapeHtml(candidate.jobTitle)}</div>
                      <div class="small text-secondary mb-2">${escapeHtml(candidate.email)}</div>
                      <label class="visually-hidden" for="pipe-stage-${escapeHtml(candidate.id)}">
                        Stage for ${escapeHtml(candidate.fullName)}
                      </label>
                      <select
                        id="pipe-stage-${escapeHtml(candidate.id)}"
                        class="form-select form-select-sm js-pipeline-stage-select"
                        data-candidate-id="${escapeHtml(candidate.id)}"
                      >
                        ${stageOptions}
                      </select>
                    </article>
                  `;
                })
                .join('')
            : '<div class="small text-secondary text-center py-4">No candidates in this stage</div>';

        return `
          <section class="rec-stage-column" aria-label="${escapeHtml(column.stage)} stage">
            <div class="rec-stage-header">
              <span class="rec-badge ${getBadgeClass(column.stage)}">${escapeHtml(column.stage)}</span>
              <span class="badge text-bg-light border">${column.candidates.length}</span>
            </div>
            <div>${cardsMarkup}</div>
          </section>
        `;
      })
      .join('');
  }

  function bindEvents() {
    searchInput.addEventListener('input', render);
    jobFilter.addEventListener('change', render);

    resetBtn.addEventListener('click', () => {
      searchInput.value = '';
      jobFilter.value = 'ALL';
      render();
    });

    boardEl.addEventListener('change', (event) => {
      const stageSelect = event.target.closest('.js-pipeline-stage-select');
      if (!stageSelect) return;

      try {
        const updated = updateApplicationStatus(stageSelect.dataset.candidateId, stageSelect.value);
        onDataChanged();
        showAlert(`${updated.fullName} moved to "${updated.status}" in pipeline.`, 'success');
      } catch (error) {
        showAlert(error.message, 'danger');
        render();
      }
    });

    boardEl.addEventListener('click', (event) => {
      const viewBtn = event.target.closest('.js-pipeline-view-candidate');
      if (viewBtn && onOpenCandidateDetail) {
        onOpenCandidateDetail(viewBtn.dataset.candidateId);
      }
    });
  }

  bindEvents();

  return {
    render,
    filterByJob: (jobId) => {
      syncJobFilter();
      jobFilter.value = jobId;
      render();
    },
  };
}
