import {
  initInterviewData,
  getInterviews,
  getInterviewers,
  getInterviewStatuses,
  getFeedbackRatings,
  getInterviewTypes,
  getMetrics,
  addInterview,
  updateInterview,
  deleteInterview,
} from '../../../services/interview-service.js';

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
  return `interview-badge--${slug}`;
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

function showAlert(message, variant = 'success') {
  const host = document.getElementById('interviewAlertHost');
  host.innerHTML = `
    <div class="alert alert-${escapeHtml(variant)} alert-dismissible fade show py-2 mb-0" role="alert">
      <span>${escapeHtml(message)}</span>
      <button type="button" class="btn-close py-2" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>
  `;
}

function renderMetrics() {
  const metrics = getMetrics();
  const kpiDefs = [
    { label: 'Total Interviews', value: metrics.total },
    { label: 'Scheduled', value: metrics.scheduled },
    { label: 'In Progress', value: metrics.inProgress },
    { label: 'Completed', value: metrics.completed },
    { label: 'Cancelled', value: metrics.cancelled },
    { label: 'No Show', value: metrics.noShow },
  ];
  const container = document.getElementById('interviewKpis');
  if (!container) return;
  container.innerHTML = kpiDefs
    .map(
      (kpi) =>
        `<div class="col-6 col-md-3 col-lg-2">
          <div class="interview-kpi-card p-3 h-100">
            <div class="interview-kpi-label mb-1">${escapeHtml(kpi.label)}</div>
            <div class="interview-kpi-value">${escapeHtml(kpi.value)}</div>
          </div>
        </div>`
    )
    .join('');
}

function renderInterviews() {
  const container = document.getElementById('interviewTableBody');
  if (!container) return;
  const interviews = getInterviews();

  if (!interviews.length) {
    container.innerHTML = '<tr><td colspan="9" class="text-center text-muted py-3">No interviews scheduled.</td></tr>';
    return;
  }

  container.innerHTML = interviews
    .map(
      (iv) =>
        `<tr>
          <td>
            <div class="d-flex align-items-center gap-2">
              <span class="rec-avatar" aria-hidden="true">${escapeHtml(getInitials(iv.candidateName))}</span>
              <div>
                <div class="fw-semibold">${escapeHtml(iv.candidateName)}</div>
                <div class="small text-secondary">${escapeHtml(iv.candidateCode)}</div>
              </div>
            </div>
          </td>
          <td>${escapeHtml(iv.jobTitle)}</td>
          <td>${escapeHtml(iv.interviewType)}</td>
          <td>${escapeHtml(iv.interviewerName)}</td>
          <td>${escapeHtml(iv.scheduledDateTime)}</td>
          <td><span class="interview-badge interview-badge--${escapeHtml(getBadgeClass(iv.status))}">${escapeHtml(iv.status)}</span></td>
          <td>${escapeHtml(iv.feedbackRating ?? '—')}</td>
          <td>${escapeHtml(iv.feedbackComments ?? '—')}</td>
          <td class="text-end text-nowrap">
            <button type="button" class="btn btn-sm btn-outline-primary me-1 js-view-interview" data-interview-id="${escapeHtml(iv.id)}">Feedback</button>
          </td>
        </tr>`
    )
    .join('');
}

function renderInterviewers() {
  const container = document.getElementById('interviewerList');
  if (!container) return;
  const interviewers = getInterviewers();

  if (!interviewers.length) {
    container.innerHTML = '<p class="text-muted">No interviewers configured.</p>';
    return;
  }

  container.innerHTML = interviewers
    .map(
      (iv) =>
        `<li class="interview-list-item">
          <div class="d-flex align-items-center gap-2">
            <span class="rec-avatar" aria-hidden="true">${escapeHtml(getInitials(iv.fullName))}</span>
            <div>
              <div class="fw-semibold">${escapeHtml(iv.fullName)}</div>
              <div class="text-secondary small">${escapeHtml(iv.designation)} - ${escapeHtml(iv.department)}</div>
              <div class="text-secondary small">${escapeHtml(iv.email)}</div>
            </div>
          </div>
        </li>`
    )
    .join('');
}

function openFeedbackModal(interviewId) {
  const interviews = getInterviews();
  const interview = interviews.find((iv) => iv.id === interviewId);
  if (!interview) return;

  const modalEl = document.getElementById('interviewFeedbackModal');
  const modal = new bootstrap.Modal(modalEl);

  document.getElementById('feedbackInterviewId').value = interview.id;
  document.getElementById('feedbackCandidateName').textContent = escapeHtml(interview.candidateName);
  document.getElementById('feedbackInterviewType').textContent = escapeHtml(interview.interviewType);
  document.getElementById('feedbackInterviewerName').textContent = escapeHtml(interview.interviewerName);
  document.getElementById('feedbackRating').value = interview.feedbackRating || '';
  document.getElementById('feedbackComments').value = interview.feedbackComments || '';

  modal.show();
}

function attachEventListeners() {
  document.getElementById('btnNewInterview')?.addEventListener('click', () => {
    const modalEl = document.getElementById('interviewScheduleModal');
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  });

  const scheduleForm = document.getElementById('interviewScheduleForm');
  if (scheduleForm) {
    scheduleForm.addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        const interviewerEl = document.getElementById('scheduleInterviewer');
        const interviewers = getInterviewers();
        const interviewer = interviewers.find((i) => i.id === interviewerEl?.value);
        const interviewerId = interviewer?.id;
        addInterview({
          candidateId: document.getElementById('scheduleCandidateId')?.value || '',
          candidateCode: document.getElementById('scheduleCandidateCode')?.value || '',
          candidateName: document.getElementById('scheduleCandidateName')?.value || '',
          jobOpeningId: document.getElementById('scheduleJobOpeningId')?.value || '',
          jobTitle: document.getElementById('scheduleJobTitle')?.value || '',
          interviewType: document.getElementById('scheduleInterviewType')?.value || '',
          interviewerId: interviewerId,
          scheduledDateTime: document.getElementById('scheduleDateTime')?.value || '',
          durationMinutes: document.getElementById('scheduleDuration')?.value || '60',
          location: document.getElementById('scheduleLocation')?.value || '',
          status: 'Scheduled',
        });
        modalHide('interviewScheduleModal');
        scheduleForm.reset();
        renderInterviews();
        renderMetrics();
        showAlert('Interview scheduled successfully.', 'success');
      } catch (error) {
        showAlert(error.message, 'danger');
      }
    });
  }

  const feedbackForm = document.getElementById('interviewFeedbackForm');
  if (feedbackForm) {
    feedbackForm.addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        const interviewId = document.getElementById('feedbackInterviewId').value;
        const rating = document.getElementById('feedbackRating').value;
        const comments = document.getElementById('feedbackComments').value;
        updateInterview(interviewId, {
          status: 'Completed',
          feedbackRating: rating ? Number(rating) : null,
          feedbackComments: comments,
        });
        modalHide('interviewFeedbackModal');
        renderInterviews();
        renderMetrics();
        showAlert('Interview feedback saved.', 'success');
      } catch (error) {
        showAlert(error.message, 'danger');
      }
    });
  }

  document.getElementById('interviewTableBody')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.js-view-interview');
    if (!btn) return;
    openFeedbackModal(btn.dataset.interviewId);
  });
}

function modalHide(modalId) {
  const el = document.getElementById(modalId);
  const modal = bootstrap.Modal.getInstance(el);
  if (modal) modal.hide();
}

async function bootstrapInterviewModule() {
  try {
    await initInterviewData();

    const interviewers = getInterviewers();
    const statuses = getInterviewStatuses();
    const ratings = getFeedbackRatings();
    const types = getInterviewTypes();

    populateSelect(
      document.getElementById('scheduleInterviewer'),
      interviewers.map((i) => ({ value: i.id, label: `${i.fullName} (${i.designation})` }))
    );
    populateSelect(
      document.getElementById('scheduleInterviewType'),
      types.map((t) => ({ value: t, label: t }))
    );
    populateSelect(
      document.getElementById('feedbackRating'),
      ratings.map((r) => ({ value: r, label: `Star ${r}` }))
    );

    renderMetrics();
    renderInterviews();
    renderInterviewers();
    attachEventListeners();
  } catch (error) {
    showAlert(
      `${error.message} Make sure you are serving this repository over a local HTTP server (not file://).`,
      'danger'
    );
  }
}

document.addEventListener('DOMContentLoaded', bootstrapInterviewModule);
