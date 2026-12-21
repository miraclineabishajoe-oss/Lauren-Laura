const InvoiceListPage = (function () {
    const STATE = {
        LOADING: 'loading',
        ERROR: 'error',
        EMPTY: 'empty',
        EMPTY_FILTERED: 'empty_filtered',
        DATA: 'data'
    };

    let allInvoices = [];
    let filteredInvoices = [];
    let currentFilters = {
        clientId: '',
        billingPeriod: '',
        paymentStatus: ''
    };

    const elements = {
        filterForm: null,
        filterClient: null,
        filterBillingPeriod: null,
        filterPaymentStatus: null,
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
        invoiceCount: null,
        errorMessage: null,
        viewModal: null,
        viewModalBody: null
    };

    function initElements() {
        elements.filterForm = document.getElementById('filter-form');
        elements.filterClient = document.getElementById('filter-client');
        elements.filterBillingPeriod = document.getElementById('filter-billing-period');
        elements.filterPaymentStatus = document.getElementById('filter-payment-status');
        elements.btnApplyFilters = document.getElementById('btn-apply-filters');
        elements.btnClearFilters = document.getElementById('btn-clear-filters');
        elements.btnClearFiltersEmpty = document.getElementById('btn-clear-filters-empty');
        elements.btnRetry = document.getElementById('btn-retry');
        elements.loadingState = document.getElementById('loading-state');
        elements.errorState = document.getElementById('error-state');
        elements.emptyState = document.getElementById('empty-state');
        elements.emptyFilteredState = document.getElementById('empty-filtered-state');
        elements.tableContainer = document.getElementById('table-container');
        elements.tableBody = document.getElementById('invoices-body');
        elements.invoiceCount = document.getElementById('record-count');
        elements.errorMessage = document.getElementById('error-message');
        elements.viewModal = new bootstrap.Modal(document.getElementById('view-invoice-modal'));
        elements.viewModalBody = document.getElementById('view-invoice-modal-body');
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
                elements.errorMessage.textContent = errorMessage || 'An error occurred while fetching invoices.';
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
            const clients = await BillingService.getInvoices();
            // Extract unique clients from invoices
            const clientMap = new Map();
            clients.data.forEach(i => {
                if (!clientMap.has(i.clientId)) {
                    clientMap.set(i.clientId, i.clientName);
                }
            });
            populateSelectWithIds(elements.filterClient, Array.from(clientMap.keys()), Array.from(clientMap.values()));

            const billingPeriods = [...new Set(clients.data.map(i => i.billingPeriod))];
            populateSelectWithBillingPeriods(elements.filterBillingPeriod, billingPeriods);

            const paymentStatuses = ['Paid', 'Pending', 'Partially Paid', 'Overdue'];
            populateSelect(elements.filterPaymentStatus, paymentStatuses, null, null, 'All Statuses');
        } catch (error) {
            console.error('Failed to load filter options:', error);
        }
    }

function populateSelectWithIds(selectEl, ids, clientNames) {
        selectEl.innerHTML = '<option value="">All Clients</option>';
        ids.forEach((id, index) => {
            const clientName = clientNames[index] || 'Client ' + id;
            const option = document.createElement('option');
            option.value = id;
            option.textContent = clientName;
            selectEl.appendChild(option);
        });
    }

    function populateSelect(selectEl, items, valueKey, labelKey, defaultLabel, transformFn = null) {
        if (!selectEl) return;
        selectEl.innerHTML = `<option value="">${defaultLabel}</option>`;
        items.forEach(item => {
            const option = document.createElement('option');
            option.value = valueKey ? item[valueKey] : (transformFn ? transformFn(item) : item);
            option.textContent = labelKey ? item[labelKey] : (transformFn ? transformFn(item) : item);
            selectEl.appendChild(option);
        });
    }

    function populateSelectWithBillingPeriods(selectEl, periods) {
        selectEl.innerHTML = '<option value="">All Periods</option>';
        periods.forEach(period => {
            const option = document.createElement('option');
            option.value = period;
            option.textContent = period;
            selectEl.appendChild(option);
        });
    }

    async function fetchInvoices() {
        showState(STATE.LOADING);

        try {
            const result = await BillingService.getInvoices(currentFilters);
            allInvoices = result.data;
            applyFilters();
        } catch (error) {
            console.error('Failed to fetch invoices:', error);
            showState(STATE.ERROR, error.message);
        }
    }

    function applyFilters() {
        filteredInvoices = [...allInvoices];

        if (currentFilters.clientId) {
            filteredInvoices = filteredInvoices.filter(i => i.clientId === parseInt(currentFilters.clientId, 10));
        }

        if (currentFilters.billingPeriod) {
            filteredInvoices = filteredInvoices.filter(i => i.billingPeriod === currentFilters.billingPeriod);
        }

        if (currentFilters.paymentStatus && currentFilters.paymentStatus !== 'All Statuses') {
            filteredInvoices = filteredInvoices.filter(i => i.paymentStatus === currentFilters.paymentStatus);
        }

        if (filteredInvoices.length === 0) {
            if (currentFilters.clientId || currentFilters.billingPeriod || (currentFilters.paymentStatus && currentFilters.paymentStatus !== 'All Statuses')) {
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
        let html = '';

        filteredInvoices.forEach(invoice => {
            const statusBadgeClass = getPaymentStatusBadgeClass(invoice.paymentStatus);
            html += `
                <tr data-invoice-number="${invoice.invoiceNumber}">
                    <td>${escapeHtml(invoice.invoiceNumber)}</td>
                    <td>${escapeHtml(invoice.clientName)}</td>
                    <td>${invoice.billingPeriod}</td>
                    <td>${formatCurrency(invoice.totalAmount)}</td>
                    <td>
                        <span class="badge bg-${statusBadgeClass} payment-status-badge">${escapeHtml(invoice.paymentStatus)}</span>
                    </td>
                    <td class="text-end">
                        <button type="button" class="btn btn-sm btn-outline-primary btn-view-invoice" data-invoice-number="${invoice.invoiceNumber}" aria-label="View invoice ${invoice.invoiceNumber}">
                            <i class="bi bi-eye"></i> View
                        </button>
                    </td>
                </tr>
            `;
        });

        elements.tableBody.innerHTML = html;
        attachViewHandlers();
    }

    function formatCurrency(amount) {
        return amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function getPaymentStatusBadgeClass(status) {
        const classMap = {
            'Paid': 'success',
            'Pending': 'warning',
            'Partially Paid': 'info',
            'Overdue': 'danger'
        };
        return classMap[status] || 'secondary';
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function attachViewHandlers() {
        elements.tableBody.querySelectorAll('.btn-view-invoice').forEach(btn => {
            btn.addEventListener('click', async () => {
                const invoiceNumber = btn.dataset.invoiceNumber;
                await openViewModal(invoiceNumber);
            });
        });
    }

    async function openViewModal(invoiceNumber) {
        try {
            const invoice = await BillingService.getInvoiceById(invoiceNumber);
            renderViewModal(invoice);
            elements.viewModal.show();
        } catch (error) {
            console.error('Failed to load invoice details:', error);
            elements.viewModalBody.innerHTML = `
                <div class="text-center py-4">
                    <i class="bi bi-exclamation-triangle text-danger" style="font-size: 2rem;"></i>
                    <p class="mt-2">Invoice not found.</p>
                </div>
            `;
            elements.viewModal.show();
        }
    }

    function renderViewModal(invoice) {
        const lineItemsHtml = invoice.lineItems.map(item => `
            <tr>
                <td>${escapeHtml(item.description)}</td>
                <td>${item.quantity}</td>
                <td>${formatCurrency(item.rate)}</td>
                <td>${formatCurrency(item.amount)}</td>
            </tr>
        `).join('');

        elements.viewModalBody.innerHTML = `
            <div class="row g-3">
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Invoice Number</label>
                    <p class="mb-0 fw-bold">${escapeHtml(invoice.invoiceNumber)}</p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Invoice Date</label>
                    <p class="mb-0">${formatDate(invoice.invoiceDate)}</p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Client Name</label>
                    <p class="mb-0">${escapeHtml(invoice.clientName)}</p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Establishment</label>
                    <p class="mb-0">${escapeHtml(invoice.establishment)}</p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Billing Period</label>
                    <p class="mb-0">${invoice.billingPeriod}</p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Due Date</label>
                    <p class="mb-0">${formatDate(invoice.dueDate)}</p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Tax Amount</label>
                    <p class="mb-0 fw-bold">${formatCurrency(invoice.taxAmount)}</p>
                </div>
                <div class="col-12 col-md-6">
                    <label class="form-label fw-medium text-muted mb-1">Total Amount</label>
                    <p class="mb-0 fw-bold">${formatCurrency(invoice.totalAmount)}</p>
                </div>
                <div class="col-12">
                    <label class="form-label fw-medium text-muted mb-1">Payment Status</label>
                    <p class="mb-0">
                        <span class="badge bg-${getPaymentStatusBadgeClass(invoice.paymentStatus)}">${escapeHtml(invoice.paymentStatus)}</span>
                    </p>
                </div>
                <div class="col-12 mt-4">
                    <label class="form-label fw-medium text-muted mb-1">Line Items</label>
                    <table class="table table-sm mb-0">
                        <thead class="table-light">
                            <tr>
                                <th>Description</th>
                                <th>Quantity</th>
                                <th>Rate</th>
                                <th>Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${lineItemsHtml}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    function getPaymentStatusBadgeClass(status) {
        const classMap = {
            'Paid': 'success',
            'Pending': 'warning',
            'Partially Paid': 'info',
            'Overdue': 'danger'
        };
        return classMap[status] || 'secondary';
    }

    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    }

    function bindEvents() {
        elements.filterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            currentFilters = {
                clientId: elements.filterClient.value,
                billingPeriod: elements.filterBillingPeriod.value,
                paymentStatus: elements.filterPaymentStatus.value
            };
            fetchInvoices();
        });

        elements.btnClearFilters.addEventListener('click', () => {
            elements.filterClient.value = '';
            elements.filterBillingPeriod.value = '';
            elements.filterPaymentStatus.value = 'All Statuses';
            currentFilters = { clientId: '', billingPeriod: '', paymentStatus: '' };
            fetchInvoices();
        });

        elements.btnClearFiltersEmpty.addEventListener('click', () => {
            elements.filterClient.value = '';
            elements.filterBillingPeriod.value = '';
            elements.filterPaymentStatus.value = 'All Statuses';
            currentFilters = { clientId: '', billingPeriod: '', paymentStatus: '' };
            fetchInvoices();
        });

        elements.btnRetry.addEventListener('click', () => {
            fetchInvoices();
        });
    }

    async function init() {
        initElements();
        bindEvents();
        await loadFilterOptions();
        await fetchInvoices();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    return { init };
})();