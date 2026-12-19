const ReportService = (function () {
    const sampleClients = [
        { id: 1, name: 'Acme Corporation' },
        { id: 2, name: 'Globex Industries' },
        { id: 3, name: 'Initech Solutions' },
        { id: 4, name: 'Wayne Enterprises' },
        { id: 5, name: 'Stark Industries' }
    ];

    const sampleEstablishments = [
        { id: 1, clientId: 1, name: 'Acme HQ - Mumbai' },
        { id: 2, clientId: 1, name: 'Acme Branch - Pune' },
        { id: 3, clientId: 2, name: 'Globex Factory - Chennai' },
        { id: 4, clientId: 2, name: 'Globex Office - Bangalore' },
        { id: 5, clientId: 3, name: 'Initech Campus - Hyderabad' },
        { id: 6, clientId: 4, name: 'Wayne HQ - Delhi' },
        { id: 7, clientId: 4, name: 'Wayne Plant - Gurgaon' },
        { id: 8, clientId: 5, name: 'Stark Tower - Mumbai' },
        { id: 9, clientId: 5, name: 'Stark R&D - Pune' }
    ];

    // Payroll Report Sample Data
    const samplePayrollReportData = {
        totalEmployees: 45,
        totalGrossPay: 1250000,
        totalDeductions: 380000,
        totalNetPay: 870000,
        employees: [
            {
                id: 1,
                employeeName: 'John Smith',
                employeeId: 'EMP-001',
                clientName: 'Acme Corporation',
                establishmentName: 'Acme HQ - Mumbai',
                billingPeriod: '2025-01',
                grossPay: 50000,
                deductions: 12000,
                netPay: 38000,
                paymentStatus: 'Paid'
            },
            {
                id: 2,
                employeeName: 'Jane Doe',
                employeeId: 'EMP-002',
                clientName: 'Acme Corporation',
                establishmentName: 'Acme HQ - Mumbai',
                billingPeriod: '2025-01',
                grossPay: 45000,
                deductions: 10000,
                netPay: 35000,
                paymentStatus: 'Paid'
            },
            {
                id: 3,
                employeeName: 'Michael Chen',
                employeeId: 'EMP-003',
                clientName: 'Globex Industries',
                establishmentName: 'Globex Factory - Chennai',
                billingPeriod: '2025-01',
                grossPay: 52000,
                deductions: 15000,
                netPay: 37000,
                paymentStatus: 'Pending'
            },
            {
                id: 4,
                employeeName: 'Emily Johnson',
                employeeId: 'EMP-004',
                clientName: 'Initech Solutions',
                establishmentName: 'Initech Campus - Hyderabad',
                billingPeriod: '2025-01',
                grossPay: 55000,
                deductions: 13000,
                netPay: 42000,
                paymentStatus: 'Partially Paid'
            },
            {
                id: 5,
                employeeName: 'David Williams',
                employeeId: 'EMP-005',
                clientName: 'Wayne Enterprises',
                establishmentName: 'Wayne HQ - Delhi',
                billingPeriod: '2025-01',
                grossPay: 60000,
                deductions: 18000,
                netPay: 42000,
                paymentStatus: 'Overdue'
            }
        ]
    };

    // Compliance Report Sample Data
    const sampleComplianceReportData = {
        totalObligations: 12,
        upcoming: 5,
        overdue: 3,
        approved: 4,
        obligations: [
            {
                id: 1,
                obligationName: 'EPF Monthly Return',
                clientName: 'Acme Corporation',
                establishmentName: 'Acme HQ - Mumbai',
                statutoryType: 'EPF',
                dueDate: '2025-01-15',
                applicableStatus: 'Yes',
                approvalStatus: 'Approved'
            },
            {
                id: 2,
                obligationName: 'ESI Monthly Filing',
                clientName: 'Acme Corporation',
                establishmentName: 'Acme HQ - Mumbai',
                statutoryType: 'ESI',
                dueDate: '2025-01-20',
                applicableStatus: 'Yes',
                approvalStatus: 'Approved'
            },
            {
                id: 3,
                obligationName: 'PT Registration',
                clientName: 'Globex Industries',
                establishmentName: 'Globex Factory - Chennai',
                statutoryType: 'PT',
                dueDate: '2025-01-25',
                applicableStatus: 'Yes',
                approvalStatus: 'Upcoming'
            },
            {
                id: 3,
                obligationName: 'LWF Annual Filing',
                clientName: 'Initech Solutions',
                establishmentName: 'Initech Campus - Hyderabad',
                statutoryType: 'LWF',
                dueDate: '2025-02-10',
                applicableStatus: 'No',
                approvalStatus: 'Overdue'
            },
            {
                id: 4,
                obligationName: 'EPF Monthly Return',
                clientName: 'Wayne Enterprises',
                establishmentName: 'Wayne HQ - Delhi',
                statutoryType: 'EPF',
                dueDate: '2025-02-01',
                applicableStatus: 'Yes',
                approvalStatus: 'Approved'
            },
            {
                id: 5,
                obligationName: 'Statutory Compliance Register',
                clientName: 'Stark Industries',
                establishmentName: 'Stark Tower - Mumbai',
                statutoryType: 'General',
                dueDate: '2025-03-01',
                applicableStatus: 'Yes',
                approvalStatus: 'Upcoming'
            },
            {
                id: 6,
                obligationName: 'PT Registration',
                clientName: 'Stark Industries',
                establishmentName: 'Stark Tower - Mumbai',
                statutoryType: 'PT',
                dueDate: '2025-03-15',
                applicableStatus: 'Yes',
                approvalStatus: 'Overdue'
            },
            {
                id: 7,
                obligationName: 'ESI Monthly Filing',
                clientName: 'Acme Corporation',
                establishmentName: 'Acme HQ - Mumbai',
                statutoryType: 'ESI',
                dueDate: '2025-01-15',
                applicableStatus: 'Yes',
                approvalStatus: 'Approved'
            },
            {
                id: 8,
                obligationName: 'Compliance Record Update',
                clientName: 'Globex Industries',
                establishmentName: 'Globex Office - Bangalore',
                statutoryType: 'General',
                dueDate: '2025-02-10',
                applicableStatus: 'Yes',
                approvalStatus: 'Approved'
            }
        ]
    };

    // Billing Report Sample Data
    const sampleBillingReportData = {
        totalInvoices: 10,
        paid: 6,
        pending: 3,
        outstanding: 1,
        invoices: [
            {
                invoiceNumber: 'INV-001',
                clientName: 'Acme Corporation',
                establishmentName: 'Acme HQ - Mumbai',
                billingPeriod: '2025-01',
                invoiceDate: '2025-01-15',
                totalAmount: 5000,
                paymentStatus: 'Paid'
            },
            {
                invoiceNumber: 'INV-002',
                clientName: 'Acme Corporation',
                establishmentName: 'Acme HQ - Mumbai',
                billingPeriod: '2025-02',
                invoiceDate: '2025-02-10',
                totalAmount: 7500,
                paymentStatus: 'Paid'
            },
            {
                invoiceNumber: 'INV-003',
                clientName: 'Globex Industries',
                establishmentName: 'Globex Factory - Chennai',
                billingPeriod: '2025-01',
                invoiceDate: '2025-01-20',
                totalAmount: 3200,
                paymentStatus: 'Pending'
            },
            {
                invoiceNumber: 'INV-004',
                clientName: 'Globex Industries',
                establishmentName: 'Globex Office - Bangalore',
                billingPeriod: '2025-03',
                invoiceDate: '2025-03-01',
                totalAmount: 4800,
                paymentStatus: 'Overdue'
            },
            {
                invoiceNumber: 'INV-005',
                clientName: 'Initech Solutions',
                establishmentName: 'Initech Campus - Hyderabad',
                billingPeriod: '2025-02',
                invoiceDate: '2025-02-15',
                totalAmount: 4500,
                paymentStatus: 'Paid'
            },
            {
                invoiceNumber: 'INV-006',
                clientName: 'Wayne Enterprises',
                establishmentName: 'Wayne HQ - Delhi',
                billingPeriod: '2025-01',
                invoiceDate: '2025-01-25',
                totalAmount: 6100,
                paymentStatus: 'Pending'
            },
            {
                invoiceNumber: 'INV-007',
                clientName: 'Stark Industries',
                establishmentName: 'Stark Tower - Mumbai',
                billingPeriod: '2025-03',
                invoiceDate: '2025-03-15',
                totalAmount: 5500,
                paymentStatus: 'Paid'
            },
            {
                invoiceNumber: 'INV-008',
                clientName: 'Acme Corporation',
                establishmentName: 'Acme HQ - Mumbai',
                billingPeriod: '2025-02',
                invoiceDate: '2025-02-20',
                totalAmount: 3800,
                paymentStatus: 'Pending'
            },
            {
                invoiceNumber: 'INV-009',
                clientName: 'Initech Solutions',
                establishmentName: 'Initech Campus - Hyderabad',
                billingPeriod: '2025-04',
                invoiceDate: '2025-04-10',
                totalAmount: 5200,
                paymentStatus: 'Partially Paid'
            },
            {
                invoiceNumber: 'INV-010',
                clientName: 'Wayne Enterprises',
                establishmentName: 'Wayne HQ - Delhi',
                billingPeriod: '2025-04',
                invoiceDate: '2025-04-25',
                totalAmount: 7200,
                paymentStatus: 'Overdue'
            }
        ]
    };

    function simulateDelay(ms = 500) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function simulateError(shouldError = false) {
        if (shouldError) {
            return Promise.reject(new Error('Failed to fetch report data. Please try again.'));
        }
        return Promise.resolve();
    }

    return {
        async getPayrollReport(filters = {}) {
            await simulateDelay(600);
            await simulateError(false);
            return { ...samplePayrollReportData };
        },

        async getComplianceReport(filters = {}) {
            await simulateDelay(600);
            await simulateError(false);
            return { ...sampleComplianceReportData };
        },

        async getBillingReport(filters = {}) {
            await simulateDelay(600);
            await simulateError(false);
            return { ...sampleBillingReportData };
        }
    };
})();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = ReportService;
}