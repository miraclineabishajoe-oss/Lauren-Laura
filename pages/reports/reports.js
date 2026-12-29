const ReportsPage = (function () {
    const REPORT_TYPES = {
        PAYROLL: 'payroll',
        COMPLIANCE: 'compliance',
        BILLING: 'billing'
    };

    let currentReportType = REPORT_TYPES.PAYROLL;
    let currentFilters = {
        clientId: '',
        siteId: '',
        period: ''
    };

    const elements = {
        reportTypePayroll: null,
        reportTypeCompliance: null,
        reportTypeBilling: null,
        filterClient: null,
        filterSite: null,
        filterPeriod: null,
        btnApplyFilters: null,
        btnClearFilters: null,
        summaryCards: null,
        reportTableContainer: null,
        exportBtn: null
    };

    function initElements() {
        elements.reportTypePayroll = document.getElementById('report-type-payroll');
        elements.reportTypeCompliance = document.getElementById('report-type-compliance');
        elements.reportTypeBilling = document.getElementById('report-type-billing');
        elements.filterClient = document.getElementById('filter-client');
        elements.filterSite = document.getElementById('filter-site');
        elements.filterPeriod = document.getElementById('filter-period');
        elements.btnApplyFilters = document.getElementById('btn-apply-filters');
        elements.btnClearFilters = document.getElementById('btn-clear-filters');
        elements.summaryCards = document.getElementById('summary-cards');
        elements.reportTableContainer = document.getElementById('report-table-container');
        elements.exportBtn = document.getElementById('btn-export');
    }

    function showReportType(type) {
        currentReportType = type;

        // Update active button
        [elements.reportTypePayroll, elements.reportTypeCompliance, elements.reportTypeBilling].forEach(btn => btn.classList.remove('active'));
        if (type === REPORT_TYPES.PAYROLL) {
            elements.reportTypePayroll.classList.add('active');
        } else if (type === REPORT_TYPES.COMPLIANCE) {
            elements.reportTypeCompliance.classList.add('active');
        } else {
            elements.reportTypeBilling.classList.add('active');
        }

        // Hide all table containers and show the selected one
        const containers = document.querySelectorAll('#report-table-container > div');
        containers.forEach(c => c.classList.add('d-none'));
        // We'll inject the specific table HTML later

        // Load the selected report type data
        loadReportData(type);
    }

    function loadReportData(reportType) {
        // Show loading state
        elements.summaryCards.innerHTML = '<p class="text-center py-4">Loading report data...</p>';
        elements.reportTableContainer.innerHTML = '';

        ReportService[`get${reportType.charAt(0).toUpperCase() + reportType.slice(1)}Report`]({}).then(data => {
            // Update summary cards
            updateSummaryCards(data, reportType);

            // Render the report table
            renderReportTable(data, reportType);

            // Update filter options based on data
            updateFilterOptions(data, reportType);
        }).catch(error => {
            elements.summaryCards.innerHTML = '<p class="text-danger">Error loading report data.</p>';
            elements.reportTableContainer.innerHTML = '<p class="text-danger">Error loading report data.</p>';
        });
    }

    function updateSummaryCards(data, type) {
        const cardsContainer = elements.summaryCards;

        switch (type) {
            case REPORT_TYPES.PAYROLL:
                cardsContainer.innerHTML = `
                    <div class="row g-3">
                        <div class="col-12 col-md-6 col-xl-3">
                            <div data-stat-card data-label="Total Employees" data-value="${data.totalEmployees}" data-icon="bi-people"></div>
                        </div>
                        <div class="col-12 col-md-6 col-xl-3">
                            <div data-stat-card data-label="Total Gross Pay" data-value="${formatCurrency(data.totalGrossPay)}" data-icon="bi-cash-stack"></div>
                        </div>
                        <div class="col-12 col-md-6 col-xl-3">
                            <div data-stat-card data-label="Total Deductions" data-value="${formatCurrency(data.totalDeductions)}" data-icon="bi-dash-circle"></div>
                        </div>
                        <div class="col-12 col-md-6 col-xl-3">
                            <div data-stat-card data-label="Total Net Pay" data-value="${formatCurrency(data.totalNetPay)}" data-icon="bi-wallet2"></div>
                        </div>
                    </div>
                `;
                break;

            case REPORT_TYPES.COMPLIANCE:
                cardsContainer.innerHTML = `
                    <div class="row g-3">
                        <div class="col-12 col-md-4">
                            <div data-stat-card data-label="Total Obligations" data-value="${data.totalObligations}" data-icon="bi-shield-check"></div>
                        </div>
                        <div class="col-12 col-md-4">
                            <div data-stat-card data-label="Upcoming" data-value="${data.upcoming}" data-icon="bi-clock"></div>
                        </div>
                        <div class="col-12 col-md-4">
                            <div data-stat-card data-label="Overdue" data-value="${data.overdue}" data-icon="bi-exclamation-triangle"></div>
                        </div>
                    </div>
                `;
                break;

            case REPORT_TYPES.BILLING:
                cardsContainer.innerHTML = `
                    <div class="row g-3">
                        <div class="col-12 col-md-4">
                            <div data-stat-card data-label="Total Invoices" data-value="${data.totalInvoices}" data-icon="bi-receipt"></div>
                        </div>
                        <div class="col-12 col-md-4">
                            <div data-stat-card data-label="Paid" data-value="${data.paid}" data-icon="bi-check-circle"></div>
                        </div>
                        <div class="col-12 col-md-4">
                            <div data-stat-card data-label="Pending" data-value="${data.pending}" data-icon="bi-hourglass-split"></div>
                        </div>
                    </div>
                `;
                break;
        }

        if (typeof fillStatCards === 'function') {
            fillStatCards();
        }
    }

    function formatCurrency(amount) {
        return amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function renderReportTable(data, type) {
        const container = elements.reportTableContainer;

        switch (type) {
            case REPORT_TYPES.PAYROLL:
                renderPayrollTable(data.employees);
                break;
            case REPORT_TYPES.COMPLIANCE:
                renderComplianceTable(data.obligations);
                break;
            case REPORT_TYPES.BILLING:
                renderBillingTable(data.invoices);
                break;
        }
    }

    function renderPayrollTable(employees) {
        const columns = [
            { key: 'employeeName', label: 'Employee Name' },
            { key: 'employeeId', label: 'Employee ID' },
            { key: 'clientName', label: 'Client' },
            { key: 'establishmentName', label: 'Establishment / Site' },
            { key: 'billingPeriod', label: 'Billing Period' },
            { key: 'grossPay', label: 'Gross Pay' },
            { key: 'deductions', label: 'Deductions' },
            { key: 'netPay', label: 'Net Pay' },
            { key: 'paymentStatus', label: 'Payment Status', badge: true }
        ];

        const rows = (employees || []).map(emp => ({
            employeeName: emp.employeeName,
            employeeId: emp.employeeId,
            clientName: emp.clientName,
            establishmentName: emp.establishmentName,
            billingPeriod: emp.billingPeriod,
            grossPay: formatCurrency(emp.grossPay),
            deductions: formatCurrency(emp.deductions),
            netPay: formatCurrency(emp.netPay),
            paymentStatus: emp.paymentStatus
        }));

        renderDataTable('report-table-container', columns, rows);
    }

    function renderComplianceTable(obligations) {
        const columns = [
            { key: 'obligationName', label: 'Obligation Name' },
            { key: 'clientName', label: 'Client' },
            { key: 'establishmentName', label: 'Establishment / Site' },
            { key: 'statutoryType', label: 'Statutory Type' },
            { key: 'dueDate', label: 'Due Date' },
            { key: 'applicableStatus', label: 'Applicable Status', badge: true },
            { key: 'approvalStatus', label: 'Approval Status', badge: true }
        ];

        const rows = (obligations || []).map(obs => ({
            obligationName: obs.obligationName,
            clientName: obs.clientName,
            establishmentName: obs.establishmentName,
            statutoryType: obs.statutoryType,
            dueDate: obs.dueDate,
            applicableStatus: obs.applicableStatus,
            approvalStatus: obs.approvalStatus
        }));

        renderDataTable('report-table-container', columns, rows);
    }

    function renderBillingTable(invoices) {
        const columns = [
            { key: 'invoiceNumber', label: 'Invoice Number' },
            { key: 'clientName', label: 'Client' },
            { key: 'establishmentName', label: 'Establishment / Site' },
            { key: 'billingPeriod', label: 'Billing Period' },
            { key: 'invoiceDate', label: 'Invoice Date' },
            { key: 'totalAmount', label: 'Total Amount' },
            { key: 'paymentStatus', label: 'Payment Status', badge: true }
        ];

        const rows = (invoices || []).map(inv => ({
            invoiceNumber: inv.invoiceNumber,
            clientName: inv.clientName,
            establishmentName: inv.establishmentName,
            billingPeriod: inv.billingPeriod,
            invoiceDate: formatDateOnly(inv.invoiceDate),
            totalAmount: formatCurrency(inv.totalAmount),
            paymentStatus: inv.paymentStatus
        }));

        renderDataTable('report-table-container', columns, rows);
    }

    function formatDateOnly(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    }

    function populateSelectOptions(selectEl, values, defaultLabel) {
        if (!selectEl) return;
        const previousValue = selectEl.value;
        selectEl.innerHTML = `<option value="">${defaultLabel}</option>`;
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

    function updateFilterOptions(data, type) {
        let rows = [];
        if (type === REPORT_TYPES.PAYROLL) {
            rows = data.employees || [];
        } else if (type === REPORT_TYPES.COMPLIANCE) {
            rows = data.obligations || [];
        } else if (type === REPORT_TYPES.BILLING) {
            rows = data.invoices || [];
        }

        const uniqueSorted = (key) => [...new Set(rows.map(item => item[key]).filter(Boolean))].sort();

        populateSelectOptions(elements.filterClient, uniqueSorted('clientName'), 'All Clients');
        populateSelectOptions(elements.filterSite, uniqueSorted('establishmentName'), 'All Sites');
        populateSelectOptions(elements.filterPeriod, uniqueSorted('billingPeriod'), 'All Periods');
    }

    function applyFilters() {
        // Filters are applied when report type is switched or filter buttons are clicked
        // The loadReportData function handles fetching with currentFilters
    }

    function bindEvents() {
        elements.reportTypePayroll.addEventListener('click', () => showReportType(REPORT_TYPES.PAYROLL));
        elements.reportTypeCompliance.addEventListener('click', () => showReportType(REPORT_TYPES.COMPLIANCE));
        elements.reportTypeBilling.addEventListener('click', () => showReportType(REPORT_TYPES.BILLING));

        const filterForm = document.getElementById('filter-form');
        if (filterForm) {
            filterForm.addEventListener('submit', (e) => {
                e.preventDefault();
                loadReportData(currentReportType);
            });
        }

        elements.btnApplyFilters.addEventListener('click', (e) => {
            e.preventDefault();
            loadReportData(currentReportType);
        });

        elements.btnClearFilters.addEventListener('click', () => {
            // Clear filters and reset to default view
            currentFilters = {
                clientId: '',
                siteId: '',
                period: ''
            };
            // Reset filter UI
            elements.filterClient.value = '';
            elements.filterSite.value = '';
            elements.filterPeriod.value = '';
            // Reload the current report type
            loadReportData(currentReportType);
        });

        elements.exportBtn.addEventListener('click', () => {
            alert('Export available after backend setup');
        });
    }

    function init() {
        initElements();
        bindEvents();

        // Initialize with Payroll Report as default
        showReportType(REPORT_TYPES.PAYROLL);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    return { init };
})();