const StatutorySetupPage = (function () {
    const STATE = {
        LOADING: 'loading',
        ERROR: 'error',
        EMPTY: 'empty',
        DATA: 'data'
    };

    let currentPage = 1;
    const recordsPerPage = 10;
    let allSetups = [];
    let filteredSetups = [];
    let currentFilters = {
        clientId: '',
        statutoryType: '',
        approvalStatus: ''
    };

    const elements = {
        filterForm: null,
        filterClient: null,
        filterStatutoryType: null,
        filterApprovalStatus: null,
        btnApplyFilters: null,
        btnClearFilters: null,
        btnRetry: null,
        tableContainer: null,
        tableBody: null,
        loadingState: null,
        errorState: null,
        emptyState: null,
        pagination: null,
        recordCount: null
    };

    function initElements() {
        elements.filterForm = document.getElementById('filter-form');
        elements.filterClient = document.getElementById('filter-client');
        elements.filterStatutoryType = document.getElementById('filter-statutory-type');
        elements.filterApprovalStatus = document.getElementById('filter-approval-status');
        elements.btnApplyFilters = document.getElementById('btn-apply-filters');
        elements.btnClearFilters = document.getElementById('btn-clear-filters');
        elements.btnRetry = document.getElementById('btn-retry');
        elements.tableContainer = document.getElementById('table-container');
        elements.tableBody = document.getElementById('setups-body');
        elements.loadingState = document.getElementById('loading-state');
        elements.errorState = document.getElementById('error-state');
        elements.emptyState = document.getElementById('empty-state');
        elements.pagination = document.getElementById('pagination');
        elements.recordCount = document.getElementById('record-count');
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
                document.getElementById('error-message').textContent = errorMessage || 'An error occurred while fetching statutory setups.';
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
            const [clients, statutoryTypes, approvalStatuses] = await Promise.all([
                ComplianceService.getClients(),
                ComplianceService.getStatutoryTypes(),
                ComplianceService.getApprovalStatuses()
            ]);

            populateSelect(elements.filterClient, clients, 'id', 'name', 'All Clients');

            populateSelect(elements.filterStatutoryType, statutoryTypes, null, null, 'All Types', (t) => t);

            populateSelect(elements.filterApprovalStatus, approvalStatuses, null, null, 'All Statuses', (s) => s);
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

    async function fetchStatutorySetups() {
        showState(STATE.LOADING);

        try {
            const result = await ComplianceService.getStatutorySetups(currentFilters);
            allSetups = result.data;
            applyFilters();
        } catch (error) {
            console.error('Failed to fetch statutory setups:', error);
            showState(STATE.ERROR, error.message);
        }
    }

    function applyFilters() {
        filteredSetups = [...allSetups];

        if (currentFilters.clientId) {
            filteredSetups = filteredSetups.filter(s => s.clientId === parseInt(currentFilters.clientId, 10));
        }

        if (currentFilters.statutoryType) {
            filteredSetups = filteredSetups.filter(s => s.statutoryType === currentFilters.statutoryType);
        }

        if (currentFilters.approvalStatus) {
            filteredSetups = filteredSetups.filter(s => s.approvalStatus === currentFilters.approvalStatus);
        }

        currentPage = 1;
        renderTable();
        renderPagination();
        updateRecordCount();
    }

    function renderTable() {
        const start = (currentPage - 1) * recordsPerPage;
        const end = start + recordsPerPage;
        const pageSetups = filteredSetups.slice(start, end);

        if (pageSetups.length === 0) {
            showState(STATE.EMPTY);
            return;
        }

        showState(STATE.DATA);

        elements.tableBody.innerHTML = pageSetups.map(setup => `
            <tr data-setup-id="${setup.id}">
                <td>${escapeHtml(setup.clientName)}</td>
                <td>${escapeHtml(setup.establishmentName)}</td>
                <td>${escapeHtml(setup.state)}</td>
                <td>
                    <span class="badge bg-primary statutory-type-badge">${escapeHtml(setup.statutoryType)}</span>
                </td>
                <td>
                    <span class="badge ${getApplicableBadgeClass(setup.applicable)} applicable-badge">${escapeHtml(setup.applicable)}</span>
                </td>
                <td>${formatDate(setup.effectiveDate)}</td>
                <td>
                    <span class="badge ${getApprovalBadgeClass(setup.approvalStatus)} approval-status-badge">${escapeHtml(setup.approvalStatus)}</span>
                </td>
                <td class="text-end">
                    <div class="btn-group btn-group-sm" role="group">
                        <a href="statutory-setup-form.html?mode=view&id=${setup.id}" class="btn btn-outline-secondary" aria-label="View ${escapeHtml(setup.clientName)} - ${escapeHtml(setup.statutoryType)}">
                            <i class="bi bi-eye"></i>
                        </a>
                        <a href="statutory-setup-form.html?mode=edit&id=${setup.id}" class="btn btn-outline-primary" aria-label="Edit ${escapeHtml(setup.clientName)} - ${escapeHtml(setup.statutoryType)}">
                            <i class="bi bi-pencil"></i>
                        </a>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    function renderPagination() {
        const totalPages = Math.ceil(filteredSetups.length / recordsPerPage);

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
        const start = filteredSetups.length > 0 ? (currentPage - 1) * recordsPerPage + 1 : 0;
        const end = Math.min(currentPage * recordsPerPage, filteredSetups.length);
        elements.recordCount.textContent = `Showing ${start} to ${end} of ${filteredSetups.length} records`;
    }

    function getApplicableBadgeClass(applicable) {
        const classMap = {
            'Yes': 'bg-success',
            'No': 'bg-danger',
            'Not Confirmed': 'bg-warning text-dark'
        };
        return classMap[applicable] || 'bg-secondary';
    }

    function getApprovalBadgeClass(status) {
        const classMap = {
            'Pending Expert Sign-off': 'bg-warning text-dark',
            'Approved': 'bg-success'
        };
        return classMap[status] || 'bg-secondary';
    }

    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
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
                statutoryType: elements.filterStatutoryType.value,
                approvalStatus: elements.filterApprovalStatus.value
            };
            fetchStatutorySetups();
        });

        elements.btnClearFilters.addEventListener('click', () => {
            elements.filterClient.value = '';
            elements.filterStatutoryType.value = '';
            elements.filterApprovalStatus.value = '';
            currentFilters = { clientId: '', statutoryType: '', approvalStatus: '' };
            fetchStatutorySetups();
        });

        elements.btnRetry.addEventListener('click', () => {
            fetchStatutorySetups();
        });
    }

    async function init() {
        initElements();
        bindEvents();
        await loadFilterOptions();
        await fetchStatutorySetups();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    return { init };
})();