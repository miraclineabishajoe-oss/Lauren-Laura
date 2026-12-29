import {
  getEmployees,
  updateOnboardingTaskStatus,
} from '../../../services/employees-module-service.js';

export function createOnboardingView({
  escapeHtml,
  getBadgeClass,
  showAlert,
  onDataChanged,
  onSelectProfile,
}) {
  const searchInput = document.getElementById('onboardingSearchInput');
  const progressFilter = document.getElementById('onboardingProgressFilter');
  const resetBtn = document.getElementById('btnResetOnboardingFilters');
  const cardsContainer = document.getElementById('onboardingCardsContainer');
  const emptyState = document.getElementById('onboardingEmptyState');

  function render() {
    const employees = getEmployees({ search: searchInput.value }).filter((emp) => {
      if (progressFilter.value === 'IN_PROGRESS') {
        return emp.onboardingProgress.pending > 0;
      }
      if (progressFilter.value === 'COMPLETED') {
        return emp.onboardingProgress.total > 0 && emp.onboardingProgress.pending === 0;
      }
      return true;
    });

    if (employees.length === 0) {
      cardsContainer.innerHTML = '';
      emptyState.classList.remove('d-none');
      return;
    }

    emptyState.classList.add('d-none');

    cardsContainer.innerHTML = employees
      .map((emp) => {
        const progress = emp.onboardingProgress;
        const tasks = Array.isArray(emp.onboardingTasks) ? emp.onboardingTasks : [];
        const pendingTasks = tasks.filter((task) => task.status === 'Pending');
        const completedTasks = tasks.filter((task) => task.status === 'Completed');

        const renderTaskRow = (task) => {
          const isCompleted = task.status === 'Completed';
          return `
            <div class="emp-task-row ${isCompleted ? 'is-completed' : ''}">
              <div class="form-check mb-0">
                <input
                  class="form-check-input js-onboarding-task-toggle"
                  type="checkbox"
                  id="onb-${escapeHtml(emp.id)}-${escapeHtml(task.id)}"
                  data-employee-id="${escapeHtml(emp.id)}"
                  data-task-id="${escapeHtml(task.id)}"
                  ${isCompleted ? 'checked' : ''}
                />
                <label
                  class="form-check-label emp-task-title small fw-medium"
                  for="onb-${escapeHtml(emp.id)}-${escapeHtml(task.id)}"
                >
                  ${escapeHtml(task.title)}
                </label>
                <div class="small text-secondary">${escapeHtml(task.category)} · Due ${escapeHtml(
            task.dueDate
          )}</div>
              </div>
              <span class="emp-badge ${getBadgeClass(task.status)}">${escapeHtml(task.status)}</span>
            </div>
          `;
        };

        return `
          <div class="col-12 col-xl-6">
            <article class="emp-subcard p-3 p-md-4 h-100">
              <div class="d-flex justify-content-between align-items-start gap-2 mb-3">
                <div>
                  <div class="d-flex flex-wrap align-items-center gap-2">
                    <button
                      type="button"
                      class="btn btn-link p-0 fw-bold text-decoration-none js-onboarding-view-profile"
                      data-employee-id="${escapeHtml(emp.id)}"
                    >
                      ${escapeHtml(emp.fullName)}
                    </button>
                    <span class="emp-badge ${getBadgeClass(emp.status)}">${escapeHtml(emp.status)}</span>
                  </div>
                  <div class="small text-secondary">
                    ${escapeHtml(emp.employeeCode)} · ${escapeHtml(emp.designationTitle)} (${escapeHtml(
          emp.departmentName
        )})
                  </div>
                </div>
                <div class="text-end">
                  <div class="fw-bold">${progress.percent}%</div>
                  <div class="small text-secondary">${progress.completed}/${progress.total} done</div>
                </div>
              </div>

              <div class="emp-progress mb-3" role="progressbar" aria-valuenow="${progress.percent}" aria-valuemin="0" aria-valuemax="100">
                <div class="emp-progress-bar h-100" style="width: ${progress.percent}%"></div>
              </div>

              <div class="mb-3">
                <div class="small fw-semibold text-secondary mb-2">
                  Pending Tasks (${pendingTasks.length})
                </div>
                <div class="d-flex flex-column gap-2">
                  ${
                    pendingTasks.length > 0
                      ? pendingTasks.map(renderTaskRow).join('')
                      : '<div class="small text-secondary fst-italic">No pending tasks.</div>'
                  }
                </div>
              </div>

              <div>
                <div class="small fw-semibold text-secondary mb-2">
                  Completed Tasks (${completedTasks.length})
                </div>
                <div class="d-flex flex-column gap-2">
                  ${
                    completedTasks.length > 0
                      ? completedTasks.map(renderTaskRow).join('')
                      : '<div class="small text-secondary fst-italic">No tasks completed yet.</div>'
                  }
                </div>
              </div>
            </article>
          </div>
        `;
      })
      .join('');
  }

  function bindEvents() {
    searchInput.addEventListener('input', render);
    progressFilter.addEventListener('change', render);

    resetBtn.addEventListener('click', () => {
      searchInput.value = '';
      progressFilter.value = 'ALL';
      render();
    });

    cardsContainer.addEventListener('change', (event) => {
      const checkbox = event.target.closest('.js-onboarding-task-toggle');
      if (!checkbox) return;

      const nextStatus = checkbox.checked ? 'Completed' : 'Pending';
      try {
        const updated = updateOnboardingTaskStatus(
          checkbox.dataset.employeeId,
          checkbox.dataset.taskId,
          nextStatus
        );
        onDataChanged();
        showAlert(
          `Onboarding task marked "${nextStatus}" for ${updated.fullName} (${updated.onboardingProgress.percent}% complete).`,
          'success'
        );
      } catch (error) {
        showAlert(error.message, 'danger');
        render();
      }
    });

    cardsContainer.addEventListener('click', (event) => {
      const profileBtn = event.target.closest('.js-onboarding-view-profile');
      if (profileBtn && onSelectProfile) {
        onSelectProfile(profileBtn.dataset.employeeId, true);
      }
    });
  }

  bindEvents();

  return {
    render,
  };
}
