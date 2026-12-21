const OutputCataloguePage = (function () {
    const STATE = {
        LOADING: 'loading',
        ERROR: 'error',
        EMPTY: 'empty',
        DATA: 'data'
    };

    const STATUTORY_TYPES = ['EPF', 'ESI', 'PT', 'LWF'];
    const DEFAULT_APPROVAL_STATUS = 'Pending expert sign-off';

    const elements = {
        filterType: null,
        filterApprovalStatus: null,
        btnClearFilters: null,
        btnRetry: null,
        loadingState: null,
        errorState: null,
        errorMessage: null,
        emptyState: null,
        tableContainer: null,
        tableBody: null,
        recordCount: null
    };

    function initElements() {
        elements.filterType = document.getElementById('filter-type');
        elements.filterApprovalStatus = document.getElementById('filter-approval-status');
        elements.btnClearFilters = document.getElementById('btn-clear-filters');
        elements.btnRetry = document.getElementById('btn-retry');
        elements.loadingState = document.getElementById('loading-state');
        elements.errorState = document.getElementById('error-state');
        elements.errorMessage = document.getElementById('error-message');
        elements.emptyState = document.getElementById('empty-state');
        elements.tableContainer = document.getElementById('table-container');
        elements.tableBody = document.getElementById('output-catalogue-body');
        elements.recordCount = document.getElementById('record-count');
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
                elements.errorMessage.textContent = message || 'An error occurred while loading the output catalogue.';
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
        if (status === 'Approved') {
            return 'success';
        }
        return 'warning';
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
        const statuses = await ComplianceService.getOutputCatalogueStatuses();
        populateSelect(elements.filterType, STATUTORY_TYPES, 'All Types');
        populateSelect(elements.filterApprovalStatus, statuses, 'All Statuses');
    }

    function getActiveFilters() {
        return {
            statutoryType: elements.filterType.value,
            approvalStatus: elements.filterApprovalStatus.value
        };
    }

    async function loadOutputs() {
        showState(STATE.LOADING);

        try {
            const result = await ComplianceService.getStatutoryOutputs(getActiveFilters());
            renderTable(result.data);
        } catch (error) {
            showState(STATE.ERROR, error.message);
        }
    }

    function renderTable(items) {
        if (!items || items.length === 0) {
            elements.recordCount.textContent = 'Showing 0 records';
            showState(STATE.EMPTY);
            return;
        }

        showState(STATE.DATA);

        elements.tableBody.innerHTML = items.map(item => {
            const approvalStatus = item.approvalStatus || DEFAULT_APPROVAL_STATUS;
            const badgeClass = getStatusBadgeClass(approvalStatus);
            return `
                <tr>
                    <td class="fw-medium">${escapeHtml(item.outputName)}</td>
                    <td><span class="badge bg-light text-dark border">${escapeHtml(item.statutoryType)}</span></td>
                    <td>${escapeHtml(item.jurisdiction)}</td>
                    <td><code>${escapeHtml(item.templateVersion)}</code></td>
                    <td><span class="badge bg-${escapeHtml(badgeClass)}">${escapeHtml(approvalStatus)}</span></td>
                </tr>
            `;
        }).join('');

        elements.recordCount.textContent = `Showing ${items.length} ${items.length === 1 ? 'record' : 'records'}`;
    }

    function bindEvents() {
        elements.filterType.addEventListener('change', loadOutputs);
        elements.filterApprovalStatus.addEventListener('change', loadOutputs);

        elements.btnClearFilters.addEventListener('click', () => {
            elements.filterType.value = '';
            elements.filterApprovalStatus.value = '';
            loadOutputs();
        });

        elements.btnRetry.addEventListener('click', loadOutputs);
    }

    async function init() {
        initElements();
        bindEvents();
        showState(STATE.LOADING);

        try {
            await loadFilterOptions();
            await loadOutputs();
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
