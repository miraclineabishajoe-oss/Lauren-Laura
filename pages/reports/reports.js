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

        ReportService[`get${type.charAt(0).toUpperCase() + type.slice(1)}Report`]({}).then(data => {
            // Update summary cards
            updateSummaryCards(data, type);

            // Render the report table
            renderReportTable(data, type);

            // Update filter options based on data
            updateFilterOptions(data, type);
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
                    <div class="row">
                        <div class="col-6 mb-3">
                            <div class="card text-white bg-primary mb-3">
                                <div class="card-header">Total Employees</div>
                                <div class="card-body">
                                    <h5 class="card-title">${data.totalEmployees}</h5>
                                </div>
                            </div>
                        </div>
                        <div class="col-6 mb-3">
                            <div class="card text-white bg-primary mb-3">
                                <div class="card-header">Total Gross Pay</div>
                                <div class="card-body">
                                    <h5 class="card-title">${formatCurrency(data.totalGrossPay)}</h5>
                                </div>
                            </div>
                        </div>
                        <div class="col-6 mb-3">
                            <div class="card text-white bg-primary mb-3">
                                <div class="card-header">Total Deductions</div>
                                <div class="card-body">
                                    <h5 class="card-title">${formatCurrency(data.totalDeductions)}</h5>
                                </div>
                            </div>
                        </div>
                        <div class="col-6 mb-3">
                            <div class="card text-white bg-primary mb-3">
                                <div class="card-header">Total Net Pay</div>
                                <div class="card-body">
                                    <h5 class="card-title">${formatCurrency(data.totalNetPay)}</h5>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                break;

            case REPORT_TYPES.COMPLIANCE:
                cardsContainer.innerHTML = `
                    <div class="row">
                        <div class="col-4 mb-3">
                            <div class="card text-white bg-warning text-dark mb-3">
                                <div class="card-header">Total Obligations</div>
                                <div class="card-body">
                                    <h5 class="card-title">${data.totalObligations}</h5>
                                </div>
                            </div>
                        </div>
                        <div class="col-4 mb-3">
                            <div class="card text-white bg-info mb-3">
                                <div class="card-header">Upcoming</div>
                                <div class="card-body">
                                    <h5 class="card-title">${data.upcoming}</h5>
                                </div>
                            </div>
                        </div>
                        <div class="col-4 mb-3">
                            <div class="card text-white bg-danger mb-3">
                                <div class="card-header">Overdue</div>
                                <div class="card-body">
                                    <h5 class="card-title">${data.overdue}</h5>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                break;

            case REPORT_TYPES.BILLING:
                cardsContainer.innerHTML = `
                    <div class="row">
                        <div class="col-4 mb-3">
                            <div class="card text-white bg-success mb-3">
                                <div class="card-header">Total Invoices</div>
                                <div class="card-body">
                                    <h5 class="card-title">${data.totalInvoices}</h5>
                                </div>
                            </div>
                        </div>
                        <div class="col-4 mb-3">
                            <div class="card text-white bg-info mb-3">
                                <div class="card-header">Paid</div>
                                <div class="card-body">
                                    <h5 class="card-title">${data.paid}</h5>
                                </div>
                            </div>
                        </div>
                        <div class="col-4 mb-3">
                            <div class="card text-white bg-warning mb-3">
                                <div class="card-header">Pending</div>
                                <div class="card-body">
                                    <h5 class="card-title">${data.pending}</h5>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                break;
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
        const container = elements.reportTableContainer;
        let html = '';

        html += `
            <table class="table table-hover table-striped mb-0">
                <thead class="table-light">
                    <tr>
                        <th>Employee Name</th>
                        <th>Employee ID</th>
                        <th>Client</th>
                        <th>Establishment / Site</th>
                        <th>Billing Period</th>
                        <th>Gross Pay</th>
                        <th>Deductions</th>
                        <th>Net Pay</th>
                        <th>Payment Status</th>
                    </tr>
                </thead>
                <tbody>
        `;

        employees.forEach(emp => {
            const statusClass = emp.paymentStatus === 'Paid' ? 'bg-success' : emp.paymentStatus === 'Pending' ? 'bg-warning' : emp.paymentStatus === 'Partially Paid' ? 'bg-info' : 'bg-danger';
            html += `
                <tr>
                    <td>${emp.employeeName}</td>
                    <td>${emp.employeeId}</td>
                    <td>${emp.clientName}</td>
                    <td>${emp.establishmentName}</td>
                    <td>${emp.billingPeriod}</td>
                    <td>${formatCurrency(emp.grossPay)}</td>
                    <td>${formatCurrency(emp.deductions)}</td>
                    <td>${formatCurrency(emp.netPay)}</td>
                    <td><span class="badge bg-${statusClass}">${emp.paymentStatus}</span></td>
                </tr>
            `;
        });

        html += `</tbody></table>`;
        container.innerHTML = html;
    }

    function renderComplianceTable(obligations) {
        const container = elements.reportTableContainer;
        let html = '';

        html += `
            <table class="table table-hover table-striped mb-0">
                <thead class="table-light">
                    <tr>
                        <th>Obligation Name</th>
                        <th>Client</th>
                        <th>Establishment / Site</th>
                        <th>Statutory Type</th>
                        <th>Due Date</th>
                        <th>Applicable Status</th>
                        <th>Approval Status</th>
                    </tr>
                </thead>
                <tbody>
        `;

        obligations.forEach(obs => {
            const applicableClass = obs.applicableStatus === 'Yes' ? 'bg-success' : obs.applicableStatus === 'No' ? 'bg-danger' : 'bg-warning text-dark';
            const approvalClass = obs.approvalStatus === 'Approved' ? 'bg-success' : obs.approvalStatus === 'Upcoming' ? 'bg-info' : 'bg-danger';
            html += `
                <tr>
                    <td>${obs.obligationName}</td>
                    <td>${obs.clientName}</td>
                    <td>${obs.establishmentName}</td>
                    <td>${obs.statutoryType}</td>
                    <td>${obs.dueDate}</td>
                    <td><span class="badge bg-${applicableClass}">${obs.applicableStatus}</span></td>
                    <td><span class="badge bg-${approvalClass}">${obs.approvalStatus}</span></td>
                </tr>
            `;
        });

        html += `</tbody></table>`;
        container.innerHTML = html;
    }

    function renderBillingTable(invoices) {
        const container = elements.reportTableContainer;
        let html = '';

        html += `
            <table class="table table-hover table-striped mb-0">
                <thead class="table-light">
                    <tr>
                        <th>Invoice Number</th>
                        <th>Client</th>
                        <th>Establishment / Site</th>
                        <th>Billing Period</th>
                        <th>Invoice Date</th>
                        <th>Total Amount</th>
                        <th>Payment Status</th>
                    </tr>
                </thead>
                <tbody>
        `;

        invoices.forEach(inv => {
            const statusClass = inv.paymentStatus === 'Paid' ? 'bg-success' : inv.paymentStatus === 'Pending' ? 'bg-warning' : inv.paymentStatus === 'Overdue' ? 'bg-danger' : 'bg-info';
            html += `
                <tr>
                    <td>${inv.invoiceNumber}</td>
                    <td>${inv.clientName}</td>
                    <td>${inv.establishmentName}</td>
                    <td>${inv.billingPeriod}</td>
                    <td>${formatDateOnly(inv.invoiceDate)}</td>
                    <td>${formatCurrency(inv.totalAmount)}</td>
                    <td><span class="badge bg-${statusClass}">${inv.paymentStatus}</span></td>
                </tr>
            `;
        });

        html += `</tbody></table>`;
        container.innerHTML = html;
    }

    function formatDateOnly(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    }

    function updateFilterOptions(data, type) {
        // Extract unique clients and sites from the report data
        const container = elements.filterClient.parentElement;
        // We'll set a basic client option - in a full implementation, would populate from data
        elements.filterClient.innerHTML = '<option value="">All Clients</option>';
        elements.filterSite.innerHTML = '<option value="">All Sites</option>';
        elements.filterPeriod.innerHTML = '<option value="">All Periods</option>';
    }

    function applyFilters() {
        // Filters are applied when report type is switched or filter buttons are clicked
        // The loadReportData function handles fetching with currentFilters
    }

    function bindEvents() {
        elements.reportTypePayroll.addEventListener('click', () => showReportType(REPORT_TYPES.PAYROLL));
        elements.reportTypeCompliance.addEventListener('click', () => showReportType(REPORT_TYPES.COMPLIANCE));
        elements.reportTypeBilling.addEventListener('click', () => showReportType(REPORT_TYPES.BILLING));

        elements.btnApplyFilters.addEventListener('click', () => {
            // Apply filters - currently just reloads the same report type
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