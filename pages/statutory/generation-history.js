const GenerationHistoryPage = (function () {
    const STATE = {
        LOADING: 'loading',
        ERROR: 'error',
        EMPTY: 'empty',
        DATA: 'data'
    };

    let detailsModal = null;

    const elements = {
        filterClient: null,
        filterOutput: null,
        filterPeriod: null,
        filterStatus: null,
        btnClearFilters: null,
        btnRetry: null,
        loadingState: null,
        errorState: null,
        errorMessage: null,
        emptyState: null,
        tableContainer: null,
        tableBody: null,
        recordCount: null,
        detailsModalEl: null,
        modalLoadingState: null,
        modalErrorState: null,
        modalDetailsContent: null,
        detailOutputName: null,
        detailClient: null,
        detailPeriod: null,
        detailGeneratedOn: null,
        detailGeneratedBy: null,
        detailStatus: null,
        detailEmployeeDataset: null,
        detailEstablishmentRef: null,
        detailPeriodInput: null,
        detailSourceRecordRef: null,
        detailRuleVersion: null,
        detailReviewerName: null,
        detailReviewStatus: null,
        detailReviewReference: null,
        detailExportEvidence: null
    };

    function initElements() {
        elements.filterClient = document.getElementById('filter-client');
        elements.filterOutput = document.getElementById('filter-output');
        elements.filterPeriod = document.getElementById('filter-period');
        elements.filterStatus = document.getElementById('filter-status');
        elements.btnClearFilters = document.getElementById('btn-clear-filters');
        elements.btnRetry = document.getElementById('btn-retry');
        elements.loadingState = document.getElementById('loading-state');
        elements.errorState = document.getElementById('error-state');
        elements.errorMessage = document.getElementById('error-message');
        elements.emptyState = document.getElementById('empty-state');
        elements.tableContainer = document.getElementById('table-container');
        elements.tableBody = document.getElementById('generation-history-body');
        elements.recordCount = document.getElementById('record-count');

        elements.detailsModalEl = document.getElementById('details-modal');
        elements.modalLoadingState = document.getElementById('modal-loading-state');
        elements.modalErrorState = document.getElementById('modal-error-state');
        elements.modalDetailsContent = document.getElementById('modal-details-content');

        elements.detailOutputName = document.getElementById('detail-output-name');
        elements.detailClient = document.getElementById('detail-client');
        elements.detailPeriod = document.getElementById('detail-period');
        elements.detailGeneratedOn = document.getElementById('detail-generated-on');
        elements.detailGeneratedBy = document.getElementById('detail-generated-by');
        elements.detailStatus = document.getElementById('detail-status');
        elements.detailEmployeeDataset = document.getElementById('detail-employee-dataset');
        elements.detailEstablishmentRef = document.getElementById('detail-establishment-ref');
        elements.detailPeriodInput = document.getElementById('detail-period-input');
        elements.detailSourceRecordRef = document.getElementById('detail-source-record-ref');
        elements.detailRuleVersion = document.getElementById('detail-rule-version');
        elements.detailReviewerName = document.getElementById('detail-reviewer-name');
        elements.detailReviewStatus = document.getElementById('detail-review-status');
        elements.detailReviewReference = document.getElementById('detail-review-reference');
        elements.detailExportEvidence = document.getElementById('detail-export-evidence');

        if (window.bootstrap && window.bootstrap.Modal) {
            detailsModal = new window.bootstrap.Modal(elements.detailsModalEl);
        }
    }

    function showState(state, message = '') {
        elements.loadingState.classList.add('d-none');
        elements.errorState.classList.add('d-none');
        elements.emptyState.classList.add('d-none');
        elements.tableContainer.classList.add('d-none');

        switch (state) {
            case STATE.LOADING:
                elements.loadingState.classList.remove('d-none');
                break;
            case STATE.ERROR:
                elements.errorMessage.textContent = message || 'An error occurred while loading generation history.';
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

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text == null ? '' : String(text);
        return div.innerHTML;
    }

    function getStatusBadgeClass(status) {
        const map = {
            'Approved': 'success',
            'Pending Review': 'warning',
            'Generated': 'info',
            'Sent Back': 'danger'
        };
        return map[status] || 'secondary';
    }

    function populateSelect(selectEl, items, defaultLabel) {
        selectEl.innerHTML = `<option value="">${escapeHtml(defaultLabel)}</option>`;
        items.forEach(item => {
            const option = document.createElement('option');
            option.value = item;
            option.textContent = item;
            selectEl.appendChild(option);
        });
    }

    async function loadFilterOptions() {
        const options = await ComplianceService.getGenerationHistoryFilterOptions();
        populateSelect(elements.filterClient, options.clients, 'All Clients');
        populateSelect(elements.filterOutput, options.outputs, 'All Outputs');
        populateSelect(elements.filterPeriod, options.periods, 'All Periods');
        populateSelect(elements.filterStatus, options.statuses, 'All Statuses');
    }

    function getActiveFilters() {
        return {
            clientName: elements.filterClient.value,
            outputName: elements.filterOutput.value,
            period: elements.filterPeriod.value,
            status: elements.filterStatus.value
        };
    }

    async function loadHistory() {
        showState(STATE.LOADING);

        try {
            const result = await ComplianceService.getGenerationHistory(getActiveFilters());
            renderTable(result.data);
        } catch (error) {
            showState(STATE.ERROR, error.message);
        }
    }

    function renderTable(records) {
        if (!records || records.length === 0) {
            elements.recordCount.textContent = 'Showing 0 records';
            showState(STATE.EMPTY);
            return;
        }

        showState(STATE.DATA);

        elements.tableBody.innerHTML = records.map(record => {
            const badgeClass = getStatusBadgeClass(record.status);
            return `
                <tr data-record-id="${record.id}">
                    <td class="fw-medium">${escapeHtml(record.outputName)}</td>
                    <td>${escapeHtml(record.clientName)}</td>
                    <td>${escapeHtml(record.period)}</td>
                    <td>${escapeHtml(record.generatedOn)}</td>
                    <td>${escapeHtml(record.generatedBy)}</td>
                    <td>${escapeHtml(record.reviewerName)}</td>
                    <td><span class="badge bg-${escapeHtml(badgeClass)}">${escapeHtml(record.status)}</span></td>
                    <td class="text-end">
                        <button type="button" class="btn btn-sm btn-outline-primary btn-view-record" data-record-id="${record.id}" aria-label="View details for ${escapeHtml(record.outputName)}">
                            <i class="bi bi-eye"></i> View
                        </button>
                    </td>
                </tr>
            `;
        }).join('');

        elements.recordCount.textContent = `Showing ${records.length} ${records.length === 1 ? 'record' : 'records'}`;

        elements.tableBody.querySelectorAll('.btn-view-record').forEach(btn => {
            btn.addEventListener('click', () => {
                openDetailsModal(btn.dataset.recordId);
            });
        });
    }

    function showModalState(state, errorMessage = '') {
        elements.modalLoadingState.classList.add('d-none');
        elements.modalErrorState.classList.add('d-none');
        elements.modalDetailsContent.classList.add('d-none');

        if (state === STATE.LOADING) {
            elements.modalLoadingState.classList.remove('d-none');
        } else if (state === STATE.ERROR) {
            elements.modalErrorState.textContent = errorMessage || 'Unable to load generation record details.';
            elements.modalErrorState.classList.remove('d-none');
        } else if (state === STATE.DATA) {
            elements.modalDetailsContent.classList.remove('d-none');
        }
    }

    function renderRecordDetails(record) {
        const statusBadgeClass = getStatusBadgeClass(record.status);
        const reviewBadgeClass = getStatusBadgeClass(record.reviewStatus);

        elements.detailOutputName.textContent = record.outputName || '—';
        elements.detailClient.textContent = record.clientName || '—';
        elements.detailPeriod.textContent = record.period || '—';
        elements.detailGeneratedOn.textContent = record.generatedOn || '—';
        elements.detailGeneratedBy.textContent = record.generatedBy || '—';
        elements.detailStatus.innerHTML = `<span class="badge bg-${escapeHtml(statusBadgeClass)}">${escapeHtml(record.status)}</span>`;

        const inputs = record.sourceInputs || {};
        elements.detailEmployeeDataset.textContent = inputs.employeeDataset || '—';
        elements.detailEstablishmentRef.textContent = inputs.establishmentRef || '—';
        elements.detailPeriodInput.textContent = inputs.periodInput || '—';
        elements.detailSourceRecordRef.textContent = inputs.sourceRecordRef || '—';

        elements.detailRuleVersion.textContent = record.ruleVersion || '—';

        elements.detailReviewerName.textContent = record.reviewerName || '—';
        elements.detailReviewStatus.innerHTML = `<span class="badge bg-${escapeHtml(reviewBadgeClass)}">${escapeHtml(record.reviewStatus || record.status)}</span>`;
        elements.detailReviewReference.textContent = record.reviewReference || '—';

        const files = Array.isArray(record.exportEvidence) ? record.exportEvidence : [];
        if (files.length === 0) {
            elements.detailExportEvidence.innerHTML = '<li class="list-group-item text-muted">No placeholder export evidence listed.</li>';
        } else {
            elements.detailExportEvidence.innerHTML = files.map(fileName => `
                <li class="list-group-item d-flex align-items-center gap-2">
                    <i class="bi bi-file-earmark-text text-muted"></i>
                    <span>${escapeHtml(fileName)}</span>
                </li>
            `).join('');
        }
    }

    async function openDetailsModal(recordId) {
        showModalState(STATE.LOADING);
        if (detailsModal) {
            detailsModal.show();
        }

        try {
            const record = await ComplianceService.getGenerationHistoryById(recordId);
            renderRecordDetails(record);
            showModalState(STATE.DATA);
        } catch (error) {
            showModalState(STATE.ERROR, error.message);
        }
    }

    function bindEvents() {
        elements.filterClient.addEventListener('change', loadHistory);
        elements.filterOutput.addEventListener('change', loadHistory);
        elements.filterPeriod.addEventListener('change', loadHistory);
        elements.filterStatus.addEventListener('change', loadHistory);

        elements.btnClearFilters.addEventListener('click', () => {
            elements.filterClient.value = '';
            elements.filterOutput.value = '';
            elements.filterPeriod.value = '';
            elements.filterStatus.value = '';
            loadHistory();
        });

        elements.btnRetry.addEventListener('click', loadHistory);
    }

    async function init() {
        initElements();
        bindEvents();
        showState(STATE.LOADING);

        try {
            await loadFilterOptions();
            await loadHistory();
        } catch (error) {
            showState(STATE.ERROR, error.message);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    return { init };
})();
