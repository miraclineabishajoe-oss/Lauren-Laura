const SalaryStructurePage = (function () {
    const STATE = {
        LOADING: 'loading',
        ERROR: 'error',
        EMPTY: 'empty',
        DATA: 'data'
    };

    let currentPage = 1;
    const recordsPerPage = 10;
    let allStructures = [];
    let filteredStructures = [];
    let currentFilters = {
        search: '',
        clientId: '',
        status: ''
    };

    const elements = {
        filterForm: null,
        filterSearch: null,
        filterClient: null,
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
        recordCount: null
    };

    function initElements() {
        elements.filterForm = document.getElementById('filter-form');
        elements.filterSearch = document.getElementById('filter-search');
        elements.filterClient = document.getElementById('filter-client');
        elements.filterStatus = document.getElementById('filter-status');
        elements.btnApplyFilters = document.getElementById('btn-apply-filters');
        elements.btnClearFilters = document.getElementById('btn-clear-filters');
        elements.btnRetry = document.getElementById('btn-retry');
        elements.tableContainer = document.getElementById('table-container');
        elements.tableBody = document.getElementById('structures-body');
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
                document.getElementById('error-message').textContent = errorMessage || 'An error occurred while fetching salary structures.';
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
            const [clients] = await Promise.all([
                PayrollService.getClients()
            ]);

            populateSelect(elements.filterClient, clients, 'id', 'name', 'All Clients');

            const structureStatuses = ['Active', 'Draft', 'Inactive'];
            populateSelect(elements.filterStatus, structureStatuses, null, null, 'All Statuses', (s) => s);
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

    async function fetchSalaryStructures() {
        showState(STATE.LOADING);

        try {
            const result = await PayrollService.getSalaryStructures(currentFilters);
            allStructures = result.data;
            applyFilters();
        } catch (error) {
            console.error('Failed to fetch salary structures:', error);
            showState(STATE.ERROR, error.message);
        }
    }

    function applyFilters() {
        filteredStructures = [...allStructures];

        if (currentFilters.search) {
            const search = currentFilters.search.toLowerCase();
            filteredStructures = filteredStructures.filter(s =>
                s.name.toLowerCase().includes(search) ||
                s.clientName.toLowerCase().includes(search)
            );
        }

        if (currentFilters.clientId) {
            filteredStructures = filteredStructures.filter(s => s.clientId === parseInt(currentFilters.clientId, 10));
        }

        if (currentFilters.status) {
            filteredStructures = filteredStructures.filter(s => s.status === currentFilters.status);
        }

        currentPage = 1;
        renderTable();
        renderPagination();
        updateRecordCount();
    }

    function renderTable() {
        const start = (currentPage - 1) * recordsPerPage;
        const end = start + recordsPerPage;
        const pageStructures = filteredStructures.slice(start, end);

        if (pageStructures.length === 0) {
            showState(STATE.EMPTY);
            return;
        }

        showState(STATE.DATA);

        elements.tableBody.innerHTML = pageStructures.map(structure => `
            <tr data-structure-id="${structure.id}">
                <td><strong>${escapeHtml(structure.name)}</strong></td>
                <td>${escapeHtml(structure.clientName)}</td>
                <td>${formatDate(structure.effectiveDate)}</td>
                <td>
                    <span class="badge bg-${getStatusColor(structure.status)} status-badge">${escapeHtml(structure.status)}</span>
                </td>
                <td class="text-end">
                    <div class="btn-group btn-group-sm" role="group">
                        <a href="salary-structure-form.html?mode=view&id=${structure.id}" class="btn btn-outline-secondary" aria-label="View ${escapeHtml(structure.name)}">
                            <i class="bi bi-eye"></i>
                        </a>
                        <a href="salary-structure-form.html?mode=edit&id=${structure.id}" class="btn btn-outline-primary" aria-label="Edit ${escapeHtml(structure.name)}">
                            <i class="bi bi-pencil"></i>
                        </a>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    function renderPagination() {
        const totalPages = Math.ceil(filteredStructures.length / recordsPerPage);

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
        const start = filteredStructures.length > 0 ? (currentPage - 1) * recordsPerPage + 1 : 0;
        const end = Math.min(currentPage * recordsPerPage, filteredStructures.length);
        elements.recordCount.textContent = `Showing ${start} to ${end} of ${filteredStructures.length} records`;
    }

    function getStatusColor(status) {
        const statusMap = {
            'Active': 'success',
            'Draft': 'secondary',
            'Inactive': 'danger'
        };
        return statusMap[status] || 'secondary';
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
                search: elements.filterSearch.value.trim(),
                clientId: elements.filterClient.value,
                status: elements.filterStatus.value
            };
            fetchSalaryStructures();
        });

        elements.btnClearFilters.addEventListener('click', () => {
            elements.filterSearch.value = '';
            elements.filterClient.value = '';
            elements.filterStatus.value = '';
            currentFilters = { search: '', clientId: '', status: '' };
            fetchSalaryStructures();
        });

        elements.btnRetry.addEventListener('click', () => {
            fetchSalaryStructures();
        });
    }

    async function init() {
        initElements();
        bindEvents();
        await loadFilterOptions();
        await fetchSalaryStructures();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    return { init };
})();