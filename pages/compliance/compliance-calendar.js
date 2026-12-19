const ComplianceCalendarPage = (function () {
    const STATE = {
        LOADING: 'loading',
        ERROR: 'error',
        EMPTY: 'empty',
        EMPTY_FILTERED: 'empty_filtered',
        DATA: 'data'
    };

    let allObligations = [];
    let filteredObligations = [];
    let currentFilters = {
        clientId: '',
        month: '',
        status: ''
    };

    const elements = {
        filterForm: null,
        filterClient: null,
        filterMonth: null,
        filterStatus: null,
        btnApplyFilters: null,
        btnClearFilters: null,
        btnClearFiltersEmpty: null,
        btnRetry: null,
        loadingState: null,
        errorState: null,
        emptyState: null,
        emptyFilteredState: null,
        calendarContainer: null,
        calendarContent: null,
        errorMessage: null,
        viewModal: null,
        viewModalBody: null
    };

    function initElements() {
        elements.filterForm = document.getElementById('filter-form');
        elements.filterClient = document.getElementById('filter-client');
        elements.filterMonth = document.getElementById('filter-month');
        elements.filterStatus = document.getElementById('filter-status');
        elements.btnApplyFilters = document.getElementById('btn-apply-filters');
        elements.btnClearFilters = document.getElementById('btn-clear-filters');
        elements.btnClearFiltersEmpty = document.getElementById('btn-clear-filters-empty');
        elements.btnRetry = document.getElementById('btn-retry');
        elements.loadingState = document.getElementById('loading-state');
        elements.errorState = document.getElementById('error-state');
        elements.emptyState = document.getElementById('empty-state');
        elements.emptyFilteredState = document.getElementById('empty-filtered-state');
        elements.calendarContainer = document.getElementById('calendar-container');
        elements.calendarContent = document.getElementById('calendar-content');
        elements.errorMessage = document.getElementById('error-message');
        elements.viewModal = new bootstrap.Modal(document.getElementById('view-obligation-modal'));
        elements.viewModalBody = document.getElementById('view-obligation-modal-body');
    }

    function showState(state, errorMessage = '') {
        elements.loadingState.classList.add('d-none');
        elements.errorState.classList.add('d-none');
        elements.emptyState.classList.add('d-none');
        elements.emptyFilteredState.classList.add('d-none');
        elements.calendarContainer.classList.add('d-none');

        switch (state) {
            case STATE.LOADING:
                elements.loadingState.classList.remove('d-none');
                break;
            case STATE.ERROR:
                elements.errorMessage.textContent = errorMessage || 'An error occurred while fetching compliance obligations.';
                elements.errorState.classList.remove('d-none');
                break;
            case STATE.EMPTY:
                elements.emptyState.classList.remove('d-none');
                break;
            case STATE.EMPTY_FILTERED:
                elements.emptyFilteredState.classList.remove('d-none');
                break;
            case STATE.DATA:
                elements.calendarContainer.classList.remove('d-none');
                break;
        }
    }

    async function loadFilterOptions() {
        try {
            const [clients, months, statuses] = await Promise.all([
                ComplianceService.getClients(),
                ComplianceService.getMonths(),
                ComplianceService.getObligationStatuses()
            ]);

            populateSelect(elements.filterClient, clients, 'id', 'name', 'All Clients');

            populateSelect(elements.filterMonth, months, null, null, 'All Months', (m) => formatMonthLabel(m));

            populateSelect(elements.filterStatus, statuses, null, null, 'All Statuses', (s) => s);
        } catch (error) {
            console.error('Failed to load filter options:', error);
        }
    }

    function populateSelect(selectEl, items, valueKey, labelKey, defaultLabel, transformFn = null) {
        selectEl.innerHTML = `<option value="">${defaultLabel}</option>`;
        items.forEach(item => {
            const option = document.createElement('option');
            option.value = valueKey ? item[valueKey] : (transformFn ? transformFn(item) : item);
            option.textContent = labelKey ? item[labelKey] : (transformFn ? transformFn(item) : item);
            selectEl.appendChild(option);
        });
    }

    async function fetchObligations() {
        showState(STATE.LOADING);

        try {
            const result = await ComplianceService.getComplianceObligations(currentFilters);
            allObligations = result.data;
            applyFilters();
        } catch (error) {
            console.error('Failed to fetch compliance obligations:', error);
            showState(STATE.ERROR, error.message);
        }
    }

    function applyFilters() {
        filteredObligations = [...allObligations];

        if (currentFilters.clientId) {
            filteredObligations = filteredObligations.filter(o => o.clientId === parseInt(currentFilters.clientId, 10));
        }

        if (currentFilters.month) {
            filteredObligations = filteredObligations.filter(o => o.dueDate.startsWith(currentFilters.month));
        }

        if (currentFilters.status) {
            filteredObligations = filteredObligations.filter(o => o.status === currentFilters.status);
        }

        if (filteredObligations.length === 0) {
            if (currentFilters.clientId || currentFilters.month || currentFilters.status) {
                showState(STATE.EMPTY_FILTERED);
            } else {
                showState(STATE.EMPTY);
            }
            return;
        }

        renderCalendar();
        showState(STATE.DATA);
    }

    function renderCalendar() {
        const groupedByMonth = groupByMonth(filteredObligations);
        const sortedMonths = Object.keys(groupedByMonth).sort().reverse();

        let html = '';

        sortedMonths.forEach(month => {
            const obligations = groupedByMonth[month];
            html += `
                <div class="month-section mb-4">
                    <h5 class="month-header d-flex align-items-center justify-content-between mb-3">
                        <span>${formatMonthLabel(month)}</span>
                        <span class="badge bg-secondary">${obligations.length} obligation${obligations.length !== 1 ? 's' : ''}</span>
                    </h5>
                    <div class="table-responsive">
                        <table class="table table-hover table-striped mb-0" role="grid">
                            <thead class="table-light">
                                <tr>
                                    <th scope="col">Obligation Name</th>
                                    <th scope="col">Client</th>
                                    <th scope="col">Establishment</th>
                                    <th scope="col">Due Date</th>
                                    <th scope="col">Owner</th>
                                    <th scope="col">Status</th>
                                    <th scope="col" class="text-end">Action</th>
                                </tr>
                            </thead>
                            <tbody>
            `;

            obligations.forEach(obligation => {
                html += `
                    <tr data-obligation-id="${obligation.id}">
                        <td><strong>${escapeHtml(obligation.name)}</strong></td>
                        <td>${escapeHtml(obligation.clientName)}</td>
                        <td>${escapeHtml(obligation.establishmentName)}</td>
                        <td>${formatDate(obligation.dueDate)}</td>
                        <td>${escapeHtml(obligation.owner)}</td>
                        <td>
                            <span class="badge ${getStatusBadgeClass(obligation.status)} status-badge">${escapeHtml(obligation.status)}</span>
                        </td>
                        <td class="text-end">
                            <button type="button" class="btn btn-sm btn-outline-primary btn-view-obligation" data-obligation-id="${obligation.id}" aria-label="View ${escapeHtml(obligation.name)}">
                                <i class="bi bi-eye"></i> View
                            </button>
                        </td>
                    </tr>
                `;
            });

            html += `
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
        });

        elements.calendarContent.innerHTML = html;
        attachViewHandlers();
    }

    function groupByMonth(obligations) {
        return obligations.reduce((groups, obligation) => {
            const month = obligation.dueDate.substring(0, 7);
            if (!groups[month]) {
                groups[month] = [];
            }
            groups[month].push(obligation);
            return groups;
        }, {});
    }

    function formatMonthLabel(month) {
        const [year, monthNum] = month.split('-');
        const date = new Date(parseInt(year, 10), parseInt(monthNum, 10) - 1);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
    }

    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    }

    function getStatusBadgeClass(status) {
        const classMap = {
            'Upcoming': 'bg-info',
            'Due soon': 'bg-warning text-dark',
            'Overdue': 'bg-danger',
            'Submitted': 'bg-primary',
            'Approved': 'bg-success'
        };
        return classMap[status] || 'bg-secondary';
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function attachViewHandlers() {
        elements.calendarContent.querySelectorAll('.btn-view-obligation').forEach(btn => {
            btn.addEventListener('click', async () => {
                const obligationId = parseInt(btn.dataset.obligationId, 10);
                await openViewModal(obligationId);
            });
        });
    }

    async function openViewModal(obligationId) {
        try {
            const obligation = await ComplianceService.getComplianceObligationById(obligationId);
            renderModalContent(obligation);
            elements.viewModal.show();
        } catch (error) {
            console.error('Failed to load obligation details:', error);
            elements.viewModalBody.innerHTML = `
                <div class="text-center py-4">
                    <i class="bi bi-exclamation-triangle text-danger" style="font-size: 2rem;"></i>
                    <p class="mt-2">Failed to load obligation details.</p>
                </div>
            `;
            elements.viewModal.show();
        }
    }

    function renderModalContent(obligation) {
        const evidenceHtml = obligation.evidence && obligation.evidence.length > 0
            ? obligation.evidence.map(file => `<li class="list-group-item"><i class="bi bi-file-earmark-text me-2"></i>${escapeHtml(file)}</li>`).join('')
            : '<li class="list-group-item text-muted">No evidence files attached</li>';

        elements.viewModalBody.innerHTML = `
            <div class="row g-3">
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Obligation Name</label>
                    <p class="mb-0"><strong>${escapeHtml(obligation.name)}</strong></p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Client</label>
                    <p class="mb-0">${escapeHtml(obligation.clientName)}</p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Establishment</label>
                    <p class="mb-0">${escapeHtml(obligation.establishmentName)}</p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Due Date</label>
                    <p class="mb-0 fw-bold">${formatDate(obligation.dueDate)}</p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Owner</label>
                    <p class="mb-0">${escapeHtml(obligation.owner)}</p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Status</label>
                    <p class="mb-0">
                        <span class="badge ${getStatusBadgeClass(obligation.status)}">${escapeHtml(obligation.status)}</span>
                    </p>
                </div>
                <div class="col-12">
                    <label class="form-label fw-medium text-muted mb-1">Evidence Files</label>
                    <ul class="list-group list-group-flush">
                        ${evidenceHtml}
                    </ul>
                </div>
            </div>
        `;
    }

    function bindEvents() {
        elements.filterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            currentFilters = {
                clientId: elements.filterClient.value,
                month: elements.filterMonth.value,
                status: elements.filterStatus.value
            };
            fetchObligations();
        });

        elements.btnClearFilters.addEventListener('click', () => {
            elements.filterClient.value = '';
            elements.filterMonth.value = '';
            elements.filterStatus.value = '';
            currentFilters = { clientId: '', month: '', status: '' };
            fetchObligations();
        });

        elements.btnClearFiltersEmpty.addEventListener('click', () => {
            elements.filterClient.value = '';
            elements.filterMonth.value = '';
            elements.filterStatus.value = '';
            currentFilters = { clientId: '', month: '', status: '' };
            fetchObligations();
        });

        elements.btnRetry.addEventListener('click', () => {
            fetchObligations();
        });
    }

    async function init() {
        initElements();
        bindEvents();
        await loadFilterOptions();
        await fetchObligations();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    return { init };
})();