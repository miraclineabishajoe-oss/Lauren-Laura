const DocumentRegisterPage = (function () {
    const STATE = {
        LOADING: 'loading',
        ERROR: 'error',
        EMPTY: 'empty',
        EMPTY_FILTERED: 'empty_filtered',
        DATA: 'data'
    };

    let allDocuments = [];
    let filteredDocuments = [];
    let currentFilters = {
        clientId: '',
        category: '',
        approvalStatus: ''
    };

    const elements = {
        filterForm: null,
        filterClient: null,
        filterCategory: null,
        filterApprovalStatus: null,
        btnApplyFilters: null,
        btnClearFilters: null,
        btnClearFiltersEmpty: null,
        btnRetry: null,
        loadingState: null,
        errorState: null,
        emptyState: null,
        emptyFilteredState: null,
        tableContainer: null,
        tableBody: null,
        documentCount: null,
        calendarContent: null,
        errorMessage: null,
        viewModal: null,
        viewModalBody: null
    };

    function initElements() {
        elements.filterForm = document.getElementById('filter-form');
        elements.filterClient = document.getElementById('filter-client');
        elements.filterCategory = document.getElementById('filter-category');
        elements.filterApprovalStatus = document.getElementById('filter-approval-status');
        elements.btnApplyFilters = document.getElementById('btn-apply-filters');
        elements.btnClearFilters = document.getElementById('btn-clear-filters');
        elements.btnClearFiltersEmpty = document.getElementById('btn-clear-filters-empty');
        elements.btnRetry = document.getElementById('btn-retry');
        elements.loadingState = document.getElementById('loading-state');
        elements.errorState = document.getElementById('error-state');
        elements.emptyState = document.getElementById('empty-state');
        elements.emptyFilteredState = document.getElementById('empty-filtered-state');
        elements.tableContainer = document.getElementById('table-container');
        elements.tableBody = document.getElementById('documents-body');
        elements.documentCount = document.getElementById('record-count');
        elements.errorMessage = document.getElementById('error-message');
        elements.viewModal = new bootstrap.Modal(document.getElementById('view-document-modal'));
        elements.viewModalBody = document.getElementById('view-document-modal-body');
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
                elements.errorMessage.textContent = errorMessage || 'An error occurred while fetching documents.';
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

    async function loadFilterOptions() {
        try {
            const clients = await DocumentService.getClients();
            populateSelect(elements.filterClient, clients, 'id', 'name', 'All Clients');

            const categories = ['Contract', 'Compliance', 'HR', 'Finance', 'IT', 'Operations', 'Legal'];
            populateSelect(elements.filterCategory, categories, null, null, 'All Categories');

            const statuses = ['Pending Approval', 'Approved', 'Sent Back'];
            populateSelect(elements.filterApprovalStatus, statuses, null, null, 'All Statuses');
        } catch (error) {
            console.error('Failed to load filter options:', error);
        }
    }

    function populateSelect(selectEl, items, valueKey, labelKey, defaultLabel, transformFn = null) {
        selectEl.innerHTML = `<option value="${defaultLabel === 'All Categories' ? 'all' : ''}">${defaultLabel}</option>`;
        items.forEach(item => {
            const option = document.createElement('option');
            option.value = valueKey ? item[valueKey] : (transformFn ? transformFn(item) : item);
            option.textContent = labelKey ? item[labelKey] : (transformFn ? transformFn(item) : item);
            selectEl.appendChild(option);
        });
    }

    async function fetchDocuments() {
        showState(STATE.LOADING);

        try {
            const result = await DocumentService.getDocuments(currentFilters);
            allDocuments = result.data;
            applyFilters();
        } catch (error) {
            console.error('Failed to fetch documents:', error);
            showState(STATE.ERROR, error.message);
        }
    }

    function applyFilters() {
        filteredDocuments = [...allDocuments];

        if (currentFilters.clientId) {
            filteredDocuments = filteredDocuments.filter(d => d.clientId === parseInt(currentFilters.clientId, 10));
        }

        if (currentFilters.category && currentFilters.category !== 'All Categories') {
            filteredDocuments = filteredDocuments.filter(d => d.category === currentFilters.category);
        }

        if (currentFilters.approvalStatus && currentFilters.approvalStatus !== 'All Statuses') {
            filteredDocuments = filteredDocuments.filter(d => d.approvalStatus === currentFilters.approvalStatus);
        }

        if (filteredDocuments.length === 0) {
            if (currentFilters.clientId || (currentFilters.category && currentFilters.category !== 'All Categories') || (currentFilters.approvalStatus && currentFilters.approvalStatus !== 'All Statuses')) {
                showState(STATE.EMPTY_FILTERED);
            } else {
                showState(STATE.EMPTY);
            }
            return;
        }

        renderTable();
        showState(STATE.DATA);
    }

    function renderTable() {
        // Group documents by approval status for badge coloring
        const statusGroups = {
            'Pending Approval': [],
            'Approved': [],
            'Sent Back': []
        };

        filteredDocuments.forEach(doc => {
            if (statusGroups.hasOwnProperty(doc.approvalStatus)) {
                statusGroups[doc.approvalStatus].push(doc);
            }
        });

        let html = '';

        // Render each status group
        const statusConfig = {
            'Pending Approval': { badgeClass: 'warning', icon: 'bi-clock' },
            'Approved': { badgeClass: 'success', icon: 'bi-check-circle' },
            'Sent Back': { badgeClass: 'danger', icon: 'bi-arrow-return-left' }
        };

        for (const [status, docs] of Object.entries(statusGroups)) {
            if (docs.length === 0) continue;

            html += `
                <div class="status-section mb-4">
                    <h5 class="status-section-header d-flex align-items-center justify-content-between mb-3">
                        <span>${status} <span class="badge bg-${statusConfig[status].badgeClass}">${docs.length}</span></span>
                        <i class="bi ${statusConfig[status].icon} small"></i>
                    </h5>
                    <div class="table-responsive">
                        <table class="table table-hover table-striped mb-0" role="grid">
                            <thead class="table-light">
                                <tr>
                                    <th scope="col">Document Name</th>
                                    <th scope="col">Category</th>
                                    <th scope="col">Client</th>
                                    <th scope="col">Linked Record</th>
                                    <th scope="col">Issue Date</th>
                                    <th scope="col">Expiry Date</th>
                                    <th scope="col">Version</th>
                                    <th scope="col">Approval Status</th>
                                    <th scope="col" class="text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
            `;

            docs.forEach(doc => {
                const statusBadgeClass = statusConfig[status].badgeClass;
                html += `
                    <tr data-document-id="${doc.id}">
                        <td><strong>${escapeHtml(doc.name)}</strong></td>
                        <td>${escapeHtml(doc.category)}</td>
                        <td>${escapeHtml(doc.clientName)}</td>
                        <td>${escapeHtml(doc.linkedRecord)}</td>
                        <td>${formatDate(doc.issueDate)}</td>
                        <td>${formatDate(doc.expiryDate)}</td>
                        <td>${doc.version}</td>
                        <td>
                            <span class="badge bg-${statusBadgeClass} status-badge">${escapeHtml(doc.approvalStatus)}</span>
                        </td>
                        <td class="text-end">
                            <div class="btn-group btn-group-sm" role="group">
                                <button type="button" class="btn btn-outline-primary btn-view-doc" data-document-id="${doc.id}" aria-label="View ${escapeHtml(doc.name)}">
                                    <i class="bi bi-eye"></i> View
                                </button>
                            </div>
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
        }

        elements.tableBody.innerHTML = html;
        attachViewHandlers();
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

    function attachViewHandlers() {
        elements.tableBody.querySelectorAll('.btn-view-doc').forEach(btn => {
            btn.addEventListener('click', async () => {
                const documentId = parseInt(btn.dataset.documentId, 10);
                await openViewModal(documentId);
            });
        });
    }

    async function openViewModal(documentId) {
        try {
            const document = await DocumentService.getDocumentById(documentId);
            renderViewModal(document);
            elements.viewModal.show();
        } catch (error) {
            console.error('Failed to load document details:', error);
            elements.viewModalBody.innerHTML = `
                <div class="text-center py-4">
                    <i class="bi bi-exclamation-triangle text-danger" style="font-size: 2rem;"></i>
                    <p class="mt-2">Failed to load document details.</p>
                </div>
            `;
            elements.viewModal.show();
        }
    }

    function renderViewModal(document) {
        const approvalHistoryHtml = document.approvalHistory && document.approvalHistory.length > 0
            ? document.approvalHistory.map(entry => `
                <li class="list-group-item d-flex justify-content-between align-items-start">
                    <div class="w-75">
                        <h6 class="mb-0">${escapeHtml(entry.previousStatus === 'N/A' ? 'Initial Approval' : entry.previousStatus)}</h6>
                        <small class="text-muted">${escapeHtml(entry.comment || '')}</small>
                    </div>
                    <div class="w-25 text-end">
                        <small>${formatDate(entry.date)}</small>
                        <br>
                        <small>${escapeHtml(entry.person || '')}</small>
                    </div>
                </li>
            `).join('')
            : '<p class="text-muted">No approval history.</p>';

        elements.viewModalBody.innerHTML = `
            <div class="row g-3">
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Document Name</label>
                    <p class="mb-0 fw-bold">${escapeHtml(document.name)}</p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Category</label>
                    <p class="mb-0">${escapeHtml(document.category)}</p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Client</label>
                    <p class="mb-0">${escapeHtml(document.clientName)}</p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Linked Record</label>
                    <p class="mb-0">${escapeHtml(document.linkedRecord)}</p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Issue Date</label>
                    <p class="mb-0 fw-bold">${formatDate(document.issueDate)}</p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Expiry Date</label>
                    <p class="mb-0 fw-bold">${formatDate(document.expiryDate)}</p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Version</label>
                    <p class="mb-0">${doc.version}</p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Approval Status</label>
                    <p class="mb-0">
                        <span class="badge bg-${getStatusBadgeClass(document.approvalStatus)}">${escapeHtml(document.approvalStatus)}</span>
                    </p>
                </div>
                <div class="col-12">
                    <label class="form-label fw-medium text-muted mb-1">Approval History</label>
                    ${approvalHistoryHtml}
                </div>
            </div>
        `;
    }

    function getStatusBadgeClass(status) {
        const classMap = {
            'Pending Approval': 'warning',
            'Approved': 'success',
            'Sent Back': 'danger'
        };
        return classMap[status] || 'secondary';
    }

    function bindEvents() {
        elements.filterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            currentFilters = {
                clientId: elements.filterClient.value,
                category: elements.filterCategory.value,
                approvalStatus: elements.filterApprovalStatus.value
            };
            fetchDocuments();
        });

        elements.btnClearFilters.addEventListener('click', () => {
            elements.filterClient.value = '';
            elements.filterCategory.value = 'All Categories';
            elements.filterApprovalStatus.value = 'All Statuses';
            currentFilters = { clientId: '', category: '', approvalStatus: '' };
            fetchDocuments();
        });

        elements.btnClearFiltersEmpty.addEventListener('click', () => {
            elements.filterClient.value = '';
            elements.filterCategory.value = 'All Categories';
            elements.filterApprovalStatus.value = 'All Statuses';
            currentFilters = { clientId: '', category: '', approvalStatus: '' };
            fetchDocuments();
        });

        elements.btnRetry.addEventListener('click', () => {
            fetchDocuments();
        });
    }

    async function init() {
        initElements();
        bindEvents();
        await loadFilterOptions();
        await fetchDocuments();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    return { init };
})();