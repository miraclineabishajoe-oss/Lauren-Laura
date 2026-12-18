const PayrollRunsPage = (function () {
    const STATE = {
        LOADING: 'loading',
        ERROR: 'error',
        EMPTY: 'empty',
        DATA: 'data'
    };

    let currentPage = 1;
    const recordsPerPage = 10;
    let allRuns = [];
    let filteredRuns = [];
    let currentFilters = {
        clientId: '',
        payrollPeriod: '',
        status: ''
    };

    const elements = {
        filterForm: null,
        filterClient: null,
        filterPeriod: null,
        filterStatus: null,
        btnApplyFilters: null,
        btnClearFilters: null,
        btnRetry: null,
        tableContainer: null,
        tableBody: null,
        loadingState: null,
        errorState: null,
        emptyState: null,
        pagination: null,
        recordCount: null,
        viewModal: null,
        viewModalBody: null
    };

    function initElements() {
        elements.filterForm = document.getElementById('filter-form');
        elements.filterClient = document.getElementById('filter-client');
        elements.filterPeriod = document.getElementById('filter-period');
        elements.filterStatus = document.getElementById('filter-status');
        elements.btnApplyFilters = document.getElementById('btn-apply-filters');
        elements.btnClearFilters = document.getElementById('btn-clear-filters');
        elements.btnRetry = document.getElementById('btn-retry');
        elements.tableContainer = document.getElementById('table-container');
        elements.tableBody = document.getElementById('payroll-runs-body');
        elements.loadingState = document.getElementById('loading-state');
        elements.errorState = document.getElementById('error-state');
        elements.emptyState = document.getElementById('empty-state');
        elements.pagination = document.getElementById('pagination');
        elements.recordCount = document.getElementById('record-count');
        elements.viewModal = new bootstrap.Modal(document.getElementById('view-run-modal'));
        elements.viewModalBody = document.getElementById('view-run-modal-body');
    }

    function showState(state, errorMessage = '') {
        elements.loadingState.classList.add('d-none');
        elements.errorState.classList.add('d-none');
        elements.emptyState.classList.add('d-none');
        elements.tableContainer.classList.add('d-none');

        switch (state) {
            case STATE.LOADING:
                elements.loadingState.classList.remove('d-none');
                break;
            case STATE.ERROR:
                document.getElementById('error-message').textContent = errorMessage || 'An error occurred while fetching payroll runs.';
                elements.errorState.classList.remove('d-none');
                break;
            case STATE.EMPTY:
                elements.emptyState.classList.remove('d-none');
                break;
            case STATE.DATA:
                elements.tableContainer.classList.remove('d-none');
                break;
        }
    }

    async function loadFilterOptions() {
        try {
            const [clients, periods, statuses] = await Promise.all([
                PayrollService.getClients(),
                PayrollService.getPayrollPeriods(),
                PayrollService.getStatuses()
            ]);

            populateSelect(elements.filterClient, clients, 'id', 'name', 'All Clients');
            populateSelect(elements.filterPeriod, periods, null, null, 'All Periods', (p) => p);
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

    async function fetchPayrollRuns() {
        showState(STATE.LOADING);

        try {
            const result = await PayrollService.getPayrollRuns(currentFilters);
            allRuns = result.data;
            applyFilters();
        } catch (error) {
            console.error('Failed to fetch payroll runs:', error);
            showState(STATE.ERROR, error.message);
        }
    }

    function applyFilters() {
        filteredRuns = [...allRuns];

        if (currentFilters.clientId) {
            filteredRuns = filteredRuns.filter(run => run.clientId === parseInt(currentFilters.clientId, 10));
        }

        if (currentFilters.payrollPeriod) {
            filteredRuns = filteredRuns.filter(run => run.payrollPeriod === currentFilters.payrollPeriod);
        }

        if (currentFilters.status) {
            filteredRuns = filteredRuns.filter(run => run.status === currentFilters.status);
        }

        currentPage = 1;
        renderTable();
        renderPagination();
        updateRecordCount();
    }

    function renderTable() {
        const start = (currentPage - 1) * recordsPerPage;
        const end = start + recordsPerPage;
        const pageRuns = filteredRuns.slice(start, end);

        if (pageRuns.length === 0) {
            showState(STATE.EMPTY);
            return;
        }

        showState(STATE.DATA);

        elements.tableBody.innerHTML = pageRuns.map(run => `
            <tr data-run-id="${run.id}">
                <td><strong>${formatPeriod(run.payrollPeriod)}</strong></td>
                <td>${escapeHtml(run.clientName)}</td>
                <td class="text-end">${run.employeeCount.toLocaleString()}</td>
                <td>
                    <span class="badge bg-${run.statusColor} status-badge">${escapeHtml(run.status)}</span>
                </td>
                <td class="text-end">
                    <button type="button" class="btn btn-sm btn-outline-primary btn-view-run" data-run-id="${run.id}" aria-label="View payroll run for ${escapeHtml(run.clientName)} - ${formatPeriod(run.payrollPeriod)}">
                        <i class="bi bi-eye"></i> View
                    </button>
                </td>
            </tr>
        `).join('');

        attachViewHandlers();
    }

    function renderPagination() {
        const totalPages = Math.ceil(filteredRuns.length / recordsPerPage);

        if (totalPages <= 1) {
            elements.pagination.innerHTML = '';
            return;
        }

        let html = '';

        html += `
            <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${currentPage - 1}" aria-label="Previous">
                    <span aria-hidden="true">&laquo;</span>
                </a>
            </li>
        `;

        const maxVisiblePages = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        if (startPage > 1) {
            html += `<li class="page-item"><a class="page-link" href="#" data-page="1">1</a></li>`;
            if (startPage > 2) {
                html += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
            }
        }

        for (let i = startPage; i <= endPage; i++) {
            html += `
                <li class="page-item ${i === currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" data-page="${i}">${i}</a>
                </li>
            `;
        }

        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                html += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
            }
            html += `<li class="page-item"><a class="page-link" href="#" data-page="${totalPages}">${totalPages}</a></li>`;
        }

        html += `
            <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${currentPage + 1}" aria-label="Next">
                    <span aria-hidden="true">&raquo;</span>
                </a>
            </li>
        `;

        elements.pagination.innerHTML = html;

        elements.pagination.querySelectorAll('a.page-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = parseInt(link.dataset.page, 10);
                if (!isNaN(page) && page !== currentPage && page >= 1 && page <= totalPages) {
                    currentPage = page;
                    renderTable();
                    renderPagination();
                    updateRecordCount();
                }
            });
        });
    }

    function updateRecordCount() {
        const start = filteredRuns.length > 0 ? (currentPage - 1) * recordsPerPage + 1 : 0;
        const end = Math.min(currentPage * recordsPerPage, filteredRuns.length);
        elements.recordCount.textContent = `Showing ${start} to ${end} of ${filteredRuns.length} records`;
    }

    function attachViewHandlers() {
        elements.tableBody.querySelectorAll('.btn-view-run').forEach(btn => {
            btn.addEventListener('click', async () => {
                const runId = btn.dataset.runId;
                await openViewModal(runId);
            });
        });
    }

    async function openViewModal(runId) {
        try {
            const run = await PayrollService.getPayrollRunById(runId);
            renderModalContent(run);
            elements.viewModal.show();
        } catch (error) {
            console.error('Failed to load payroll run details:', error);
            elements.viewModalBody.innerHTML = `
                <div class="text-center py-4">
                    <i class="bi bi-exclamation-triangle text-danger" style="font-size: 2rem;"></i>
                    <p class="mt-2">Failed to load payroll run details.</p>
                </div>
            `;
            elements.viewModal.show();
        }
    }

    function renderModalContent(run) {
        const formattedPeriod = formatPeriod(run.payrollPeriod);
        const createdDate = new Date(run.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
        const processedDate = run.processedAt ? new Date(run.processedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—';

        elements.viewModalBody.innerHTML = `
            <div class="row g-3">
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Payroll Period</label>
                    <p class="mb-0"><strong>${formattedPeriod}</strong></p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Client</label>
                    <p class="mb-0">${escapeHtml(run.clientName)}</p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Employee Count</label>
                    <p class="mb-0">${run.employeeCount.toLocaleString()}</p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Status</label>
                    <p class="mb-0">
                        <span class="badge bg-${run.statusColor}">${escapeHtml(run.status)}</span>
                    </p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Created On</label>
                    <p class="mb-0">${createdDate}</p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Processed On</label>
                    <p class="mb-0 ${run.processedAt ? '' : 'text-muted'}">${processedDate}</p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Total Gross</label>
                    <p class="mb-0 fw-bold">$${run.totalGross.toLocaleString()}</p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Total Net</label>
                    <p class="mb-0 fw-bold">$${run.totalNet.toLocaleString()}</p>
                </div>
            </div>
        `;
    }

    function formatPeriod(period) {
        const [year, month] = period.split('-');
        const date = new Date(parseInt(year, 10), parseInt(month, 10) - 1);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function bindEvents() {
        elements.filterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            currentFilters = {
                clientId: elements.filterClient.value,
                payrollPeriod: elements.filterPeriod.value,
                status: elements.filterStatus.value
            };
            fetchPayrollRuns();
        });

        elements.btnClearFilters.addEventListener('click', () => {
            elements.filterClient.value = '';
            elements.filterPeriod.value = '';
            elements.filterStatus.value = '';
            currentFilters = { clientId: '', payrollPeriod: '', status: '' };
            fetchPayrollRuns();
        });

        elements.btnRetry.addEventListener('click', () => {
            fetchPayrollRuns();
        });
    }

    async function init() {
        initElements();
        bindEvents();
        await loadFilterOptions();
        await fetchPayrollRuns();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    return { init };
})();