import {
  initRecruitmentData,
  getRecruitmentMetrics,
} from '../../../services/recruitment-service.js';
import { createCandidatesView } from './candidates-view.js';
import { createJobOpeningsView } from './job-openings-view.js';
import { createPipelineView } from './pipeline-view.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getBadgeClass(status) {
  const slug = String(status || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-');
  return `rec-badge--${slug}`;
}

function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function populateSelect(selectEl, options, { defaultOption = null, preserveValue = false } = {}) {
  const previousValue = preserveValue ? selectEl.value : '';
  const items = [];

  if (defaultOption) {
    items.push(defaultOption);
  }
  items.push(...options);

  selectEl.innerHTML = items
    .map(
      (opt) =>
        `<option value="${escapeHtml(opt.value)}">${escapeHtml(opt.label)}</option>`
    )
    .join('');

  if (preserveValue && items.some((opt) => opt.value === previousValue)) {
    selectEl.value = previousValue;
  }
}

function renderMetrics() {
  const metrics = getRecruitmentMetrics();
  document.getElementById('kpiOpenVacancies').textContent = metrics.openVacancies;
  document.getElementById('kpiTotalCandidates').textContent = metrics.totalCandidates;
  document.getElementById('kpiActivePipeline').textContent = metrics.activePipelineCount;
  document.getElementById('kpiHiredCount').textContent = metrics.hiredCount;
}

function showAlert(message, variant = 'success') {
  const host = document.getElementById('recruitmentAlertHost');
  host.innerHTML = `
    <div class="alert alert-${escapeHtml(variant)} alert-dismissible fade show py-2 mb-0" role="alert">
      <span>${escapeHtml(message)}</span>
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>
  `;
}

async function bootstrapRecruitmentModule() {
  try {
    await initRecruitmentData();

    let candidatesView;
    let jobOpeningsView;
    let pipelineView;

    const refreshAllViews = () => {
      renderMetrics();
      candidatesView.render();
      jobOpeningsView.render();
      pipelineView.render();
    };

    const sharedUiHelpers = {
      escapeHtml,
      getBadgeClass,
      getInitials,
      populateSelect,
      showAlert,
      onDataChanged: refreshAllViews,
    };

    candidatesView = createCandidatesView(sharedUiHelpers);

    jobOpeningsView = createJobOpeningsView({
      ...sharedUiHelpers,
      onFilterPipelineByJob: (jobId) => {
        pipelineView.filterByJob(jobId);
        const pipelineTabEl = document.getElementById('tab-pipeline');
        window.bootstrap.Tab.getOrCreateInstance(pipelineTabEl).show();
      },
    });

    pipelineView = createPipelineView({
      ...sharedUiHelpers,
      onOpenCandidateDetail: (candidateId) => candidatesView.openDetailModal(candidateId),
    });

    document
      .getElementById('btnNewCandidate')
      .addEventListener('click', () => candidatesView.openCreateModal());
    document
      .getElementById('btnNewJobOpening')
      .addEventListener('click', () => jobOpeningsView.openCreateModal());

    refreshAllViews();
  } catch (error) {
    showAlert(
      `${error.message} Make sure you are serving this repository over a local HTTP server (not file://).`,
      'danger'
    );
  }
}

document.addEventListener('DOMContentLoaded', bootstrapRecruitmentModule);
