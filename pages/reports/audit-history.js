const AuditHistoryPage = (function () {
    const STATE = {
        LOADING: 'loading',
        ERROR: 'error',
        EMPTY: 'empty',
        EMPTY_FILTERED: 'empty_filtered',
        DATA: 'data'
    };

    let allAuditRecords = [];
    let filteredAuditRecords = [];
    let currentFilters = {
        client: '',
        user: '',
        action: '',
        fromDate: '',
        toDate: ''
    };

    const elements = {
        filterForm: null,
        filterClient: null,
        filterUser: null,
        filterAction: null,
        filterFromDate: null,
        filterToDate: null,
        btnApplyFilters: null,
        btnClearFilters: null,
        btnClearFiltersEmpty: null,
        btnRetry: null,
        loadingState: null,
        errorState: null,
        emptyState: null,
        emptyFilteredState: null,
        tableContainer: null,
        recordCount: null,
        errorMessage: null
    };

    function initElements() {
        elements.filterForm = document.getElementById('filter-form');
        elements.filterClient = document.getElementById('filter-client');
        elements.filterUser = document.getElementById('filter-user');
        elements.filterAction = document.getElementById('filter-action');
        elements.filterFromDate = document.getElementById('filter-from-date');
        elements.filterToDate = document.getElementById('filter-to-date');
        elements.btnApplyFilters = document.getElementById('btn-apply-filters');
        elements.btnClearFilters = document.getElementById('btn-clear-filters');
        elements.btnClearFiltersEmpty = document.getElementById('btn-clear-filters-empty');
        elements.btnRetry = document.getElementById('btn-retry');
        elements.loadingState = document.getElementById('loading-state');
        elements.errorState = document.getElementById('error-state');
        elements.emptyState = document.getElementById('empty-state');
        elements.emptyFilteredState = document.getElementById('empty-filtered-state');
        elements.tableContainer = document.getElementById('table-container');
        elements.recordCount = document.getElementById('record-count');
        elements.errorMessage = document.getElementById('error-message');
    }

    function showState(state, errorMessage = '') {
        elements.loadingState.classList.add('d-none');
        elements.errorState.classList.add('d-none');
        elements.emptyState.classList.add('d-none');
        elements.emptyFilteredState.classList.add('d-none');
        elements.tableContainer.classList.add('d-none');

        switch (state) {
            case STATE.LOADING:
                elements.loadingState.classList.remove('d-none');
                break;
            case STATE.ERROR:
                elements.errorMessage.textContent = errorMessage || 'An error occurred while fetching audit history.';
                elements.errorState.classList.remove('d-none');
                break;
            case STATE.EMPTY:
                elements.emptyState.classList.remove('d-none');
                break;
            case STATE.EMPTY_FILTERED:
                elements.emptyFilteredState.classList.remove('d-none');
                break;
            case STATE.DATA:
                elements.tableContainer.classList.remove('d-none');
                break;
        }
    }

    function populateSelectOptions(selectEl, values, defaultLabel) {
        if (!selectEl) return;
        const previousValue = selectEl.value;
        selectEl.innerHTML = `<option value="">${escapeHtml(defaultLabel)}</option>`;
        values.forEach(value => {
            const option = document.createElement('option');
            option.value = value;
            option.textContent = value;
            selectEl.appendChild(option);
        });
        if (previousValue && values.includes(previousValue)) {
            selectEl.value = previousValue;
        }
    }

    async function loadFilterOptions() {
        const uniqueSorted = (key) => [...new Set(allAuditRecords.map(r => r[key]).filter(Boolean))].sort();

        populateSelectOptions(elements.filterClient, uniqueSorted('client'), 'All Clients');
        populateSelectOptions(elements.filterUser, uniqueSorted('user'), 'All Users');
        populateSelectOptions(elements.filterAction, uniqueSorted('action'), 'All Actions');
    }

    async function fetchAuditHistory() {
        showState(STATE.LOADING);

        try {
            const result = await AuditService.getAuditHistory(currentFilters);
            allAuditRecords = result.data;
            await loadFilterOptions();
            await applyFilters();
        } catch (error) {
            console.error('Failed to fetch audit history:', error);
            showState(STATE.ERROR, error.message);
        }
    }

    async function applyFilters() {
        filteredAuditRecords = [...allAuditRecords];

        if (currentFilters.client) {
            filteredAuditRecords = filteredAuditRecords.filter(r => r.client === currentFilters.client);
        }

        if (currentFilters.user) {
            filteredAuditRecords = filteredAuditRecords.filter(r => r.user === currentFilters.user);
        }

        if (currentFilters.action) {
            filteredAuditRecords = filteredAuditRecords.filter(r => r.action === currentFilters.action);
        }

        // Date range filtering
        if (currentFilters.fromDate || currentFilters.toDate) {
            filteredAuditRecords = filteredAuditRecords.filter(r => {
                const date = new Date(r.dateTime);
                const from = currentFilters.fromDate ? new Date(currentFilters.fromDate) : new Date(0);
                const to = currentFilters.toDate ? new Date(currentFilters.toDate) : new Date();
                return date >= from && date <= to;
            });
        }

        if (filteredAuditRecords.length === 0) {
            if (currentFilters.client || currentFilters.user || currentFilters.action || currentFilters.fromDate || currentFilters.toDate) {
                showState(STATE.EMPTY_FILTERED);
            } else {
                showState(STATE.EMPTY);
            }
            return;
        }

        await renderTable();
        showState(STATE.DATA);
    }

    async function renderTable() {
        const columns = [
            { key: 'dateTime', label: 'Date and Time' },
            { key: 'user', label: 'User' },
            { key: 'client', label: 'Client' },
            { key: 'action', label: 'Action' },
            { key: 'record', label: 'Record' },
            { key: 'details', label: 'Details' }
        ];

        const rows = filteredAuditRecords.map(record => ({
            dateTime: formatDateTime(record.dateTime),
            user: record.user,
            client: record.client,
            action: record.action,
            record: record.record,
            details: record.details
        }));

        await renderDataTable('audit-history-data-table', columns, rows);
        elements.recordCount.textContent = `Showing ${filteredAuditRecords.length} of ${allAuditRecords.length} records`;
    }

    function formatDateTime(dateTimeString) {
        const date = new Date(dateTimeString);
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    function formatDateOnly(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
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
                client: elements.filterClient.value,
                user: elements.filterUser.value,
                action: elements.filterAction.value,
                fromDate: elements.filterFromDate.value,
                toDate: elements.filterToDate.value
            };
            fetchAuditHistory();
        });

        elements.btnClearFilters.addEventListener('click', () => {
            elements.filterClient.value = '';
            elements.filterUser.value = '';
            elements.filterAction.value = '';
            elements.filterFromDate.value = '';
            elements.filterToDate.value = '';
            currentFilters = { client: '', user: '', action: '', fromDate: '', toDate: '' };
            fetchAuditHistory();
        });

        elements.btnClearFiltersEmpty.addEventListener('click', () => {
            elements.filterClient.value = '';
            elements.filterUser.value = '';
            elements.filterAction.value = '';
            elements.filterFromDate.value = '';
            elements.filterToDate.value = '';
            currentFilters = { client: '', user: '', action: '', fromDate: '', toDate: '' };
            fetchAuditHistory();
        });

        elements.btnRetry.addEventListener('click', () => {
            fetchAuditHistory();
        });
    }

    async function init() {
        initElements();
        bindEvents();
        await loadFilterOptions();
        await fetchAuditHistory();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    return { init };
})();