const PayslipPage = (function () {
    const STATE = {
        LOADING: 'loading',
        ERROR: 'error',
        EMPTY: 'empty',
        DATA: 'data'
    };

    let currentRunId = null;
    let currentEmployeeId = null;

    const elements = {
        employeeLoading: null,
        employeeError: null,
        employeeEmpty: null,
        employeeForm: null,
        employeeSelect: null,
        btnViewPayslip: null,
        btnRetryEmployees: null,
        employeeErrorMessage: null,
        payrollRunInfo: null,
        payslipLoading: null,
        payslipError: null,
        payslipEmpty: null,
        payslipContent: null,
        payslipErrorMessage: null,
        btnRetryPayslip: null,
        btnPrintPayslip: null,
        btnDownloadPayslip: null,
        payslipEmployeeName: null,
        payslipEmployeeId: null,
        payslipClientName: null,
        payslipPayPeriod: null,
        payslipStatus: null,
        payslipGeneratedDate: null,
        earningsTableBody: null,
        deductionsTableBody: null,
        payslipGrossTotal: null,
        payslipDeductionTotal: null,
        payslipNetPay: null
    };

    function initElements() {
        elements.employeeLoading = document.getElementById('employee-loading');
        elements.employeeError = document.getElementById('employee-error');
        elements.employeeEmpty = document.getElementById('employee-empty');
        elements.employeeForm = document.getElementById('employee-form');
        elements.employeeSelect = document.getElementById('employee-select');
        elements.btnViewPayslip = document.getElementById('btn-view-payslip');
        elements.btnRetryEmployees = document.getElementById('btn-retry-employees');
        elements.employeeErrorMessage = document.getElementById('employee-error-message');
        elements.payrollRunInfo = document.getElementById('payroll-run-info');
        elements.payslipLoading = document.getElementById('payslip-loading');
        elements.payslipError = document.getElementById('payslip-error');
        elements.payslipEmpty = document.getElementById('payslip-empty');
        elements.payslipContent = document.getElementById('payslip-content');
        elements.payslipErrorMessage = document.getElementById('payslip-error-message');
        elements.btnRetryPayslip = document.getElementById('btn-retry-payslip');
        elements.btnPrintPayslip = document.getElementById('btn-print-payslip');
        elements.btnDownloadPayslip = document.getElementById('btn-download-payslip');
        elements.payslipEmployeeName = document.getElementById('payslip-employee-name');
        elements.payslipEmployeeId = document.getElementById('payslip-employee-id');
        elements.payslipClientName = document.getElementById('payslip-client-name');
        elements.payslipPayPeriod = document.getElementById('payslip-pay-period');
        elements.payslipStatus = document.getElementById('payslip-status');
        elements.payslipGeneratedDate = document.getElementById('payslip-generated-date');
        elements.earningsTableBody = document.querySelector('#earnings-table tbody');
        elements.deductionsTableBody = document.querySelector('#deductions-table tbody');
        elements.payslipGrossTotal = document.getElementById('payslip-gross-total');
        elements.payslipDeductionTotal = document.getElementById('payslip-deduction-total');
        elements.payslipNetPay = document.getElementById('payslip-net-pay');
    }

    function showEmployeeState(state, errorMessage = '') {
        elements.employeeLoading.classList.add('d-none');
        elements.employeeError.classList.add('d-none');
        elements.employeeEmpty.classList.add('d-none');
        elements.employeeForm.classList.add('d-none');

        switch (state) {
            case STATE.LOADING:
                elements.employeeLoading.classList.remove('d-none');
                break;
            case STATE.ERROR:
                elements.employeeErrorMessage.textContent = errorMessage || 'An error occurred while fetching employees.';
                elements.employeeError.classList.remove('d-none');
                break;
            case STATE.EMPTY:
                elements.employeeEmpty.classList.remove('d-none');
                break;
            case STATE.DATA:
                elements.employeeForm.classList.remove('d-none');
                break;
        }
    }

    function showPayslipState(state, errorMessage = '') {
        elements.payslipLoading.classList.add('d-none');
        elements.payslipError.classList.add('d-none');
        elements.payslipEmpty.classList.add('d-none');
        elements.payslipContent.classList.add('d-none');

        switch (state) {
            case STATE.LOADING:
                elements.payslipLoading.classList.remove('d-none');
                break;
            case STATE.ERROR:
                elements.payslipErrorMessage.textContent = errorMessage || 'An error occurred while fetching the payslip.';
                elements.payslipError.classList.remove('d-none');
                break;
            case STATE.EMPTY:
                elements.payslipEmpty.classList.remove('d-none');
                break;
            case STATE.DATA:
                elements.payslipContent.classList.remove('d-none');
                break;
        }
    }

    function getRunIdFromUrl() {
        const params = new URLSearchParams(window.location.search);
        return params.get('runId');
    }

    function formatPeriod(period) {
        const [year, month] = period.split('-');
        const date = new Date(parseInt(year, 10), parseInt(month, 10) - 1);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
    }

    function formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2
        }).format(amount);
    }

    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    }

    function getStatusBadgeClass(status) {
        const statusMap = {
            'Processed': 'success',
            'Pending': 'warning',
            'Approved': 'primary',
            'Paid': 'info'
        };
        return statusMap[status] || 'secondary';
    }

    async function loadPayrollRunInfo() {
        try {
            const run = await PayrollService.getPayrollRunById(currentRunId);
            elements.payrollRunInfo.innerHTML = `
                <div class="row g-3">
                    <div class="col-12">
                        <label class="form-label fw-medium text-muted mb-1">Payroll Period</label>
                        <p class="mb-0 fw-bold">${formatPeriod(run.payrollPeriod)}</p>
                    </div>
                    <div class="col-12">
                        <label class="form-label fw-medium text-muted mb-1">Client</label>
                        <p class="mb-0">${run.clientName}</p>
                    </div>
                    <div class="col-12">
                        <label class="form-label fw-medium text-muted mb-1">Status</label>
                        <p class="mb-0">
                            <span class="badge bg-${run.statusColor}">${run.status}</span>
                        </p>
                    </div>
                    <div class="col-12">
                        <label class="form-label fw-medium text-muted mb-1">Employee Count</label>
                        <p class="mb-0">${run.employeeCount.toLocaleString()}</p>
                    </div>
                </div>
            `;
        } catch (error) {
            console.error('Failed to load payroll run info:', error);
            elements.payrollRunInfo.innerHTML = `
                <div class="text-center py-3 text-muted">
                    <i class="bi bi-exclamation-triangle"></i>
                    <p class="mb-0 mt-2">Failed to load payroll run details</p>
                </div>
            `;
        }
    }

    async function loadEmployees() {
        showEmployeeState(STATE.LOADING);

        try {
            const employees = await PayrollService.getEmployeesByPayrollRun(currentRunId);
            
            if (employees.length === 0) {
                showEmployeeState(STATE.EMPTY);
                return;
            }

            elements.employeeSelect.innerHTML = '<option value="">Choose an employee...</option>';
            employees.forEach(emp => {
                const option = document.createElement('option');
                option.value = emp.id;
                option.textContent = `${emp.name} (${emp.employeeId})`;
                elements.employeeSelect.appendChild(option);
            });

            showEmployeeState(STATE.DATA);
        } catch (error) {
            console.error('Failed to load employees:', error);
            showEmployeeState(STATE.ERROR, error.message);
        }
    }

    async function loadPayslip(employeeId) {
        showPayslipState(STATE.LOADING);
        currentEmployeeId = employeeId;

        try {
            const payslip = await PayrollService.getPayslip(currentRunId, employeeId);
            renderPayslip(payslip);
            showPayslipState(STATE.DATA);
        } catch (error) {
            console.error('Failed to load payslip:', error);
            showPayslipState(STATE.ERROR, error.message);
        }
    }

    function renderPayslip(payslip) {
        elements.payslipEmployeeName.textContent = payslip.employeeName;
        elements.payslipEmployeeId.textContent = payslip.employeeId;
        elements.payslipClientName.textContent = payslip.clientName;
        elements.payslipPayPeriod.textContent = formatPeriod(payslip.payPeriod);
        
        const statusBadgeClass = getStatusBadgeClass(payslip.status);
        elements.payslipStatus.innerHTML = `<span class="badge bg-${statusBadgeClass}">${payslip.status}</span>`;
        
        elements.payslipGeneratedDate.textContent = formatDate(payslip.generatedAt);

        elements.earningsTableBody.innerHTML = payslip.earnings.map(item => `
            <tr>
                <td>${escapeHtml(item.label)}</td>
                <td class="text-end">${formatCurrency(item.amount)}</td>
            </tr>
        `).join('');

        elements.deductionsTableBody.innerHTML = payslip.deductions.map(item => `
            <tr>
                <td>${escapeHtml(item.label)}</td>
                <td class="text-end">${formatCurrency(item.amount)}</td>
            </tr>
        `).join('');

        elements.payslipGrossTotal.textContent = formatCurrency(payslip.grossTotal);
        elements.payslipDeductionTotal.textContent = formatCurrency(payslip.deductionTotal);
        elements.payslipNetPay.textContent = formatCurrency(payslip.netPay);
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function bindEvents() {
        elements.btnViewPayslip.addEventListener('click', () => {
            const employeeId = elements.employeeSelect.value;
            if (employeeId) {
                loadPayslip(employeeId);
            }
        });

        elements.employeeSelect.addEventListener('change', () => {
            elements.btnViewPayslip.disabled = !elements.employeeSelect.value;
        });

        elements.btnRetryEmployees.addEventListener('click', () => {
            loadEmployees();
        });

        elements.btnRetryPayslip.addEventListener('click', () => {
            if (currentEmployeeId) {
                loadPayslip(currentEmployeeId);
            }
        });

        elements.btnPrintPayslip.addEventListener('click', () => {
            window.print();
        });

        elements.btnDownloadPayslip.addEventListener('click', () => {
            alert('PDF download functionality would be implemented here. This is a demo with sample data.');
        });
    }

    async function init() {
        initElements();
        bindEvents();

        currentRunId = getRunIdFromUrl();
        if (!currentRunId) {
            showEmployeeState(STATE.ERROR, 'No payroll run selected. Please go back and select a payroll run.');
            showPayslipState(STATE.EMPTY);
            return;
        }

        await loadPayrollRunInfo();
        await loadEmployees();
        showPayslipState(STATE.EMPTY);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    return { init };
})();