const PayrollService = (function () {
    const sampleClients = [
        { id: 1, name: 'Acme Corporation' },
        { id: 2, name: 'Globex Industries' },
        { id: 3, name: 'Initech Solutions' },
        { id: 4, name: 'Wayne Enterprises' },
        { id: 5, name: 'Stark Industries' }
    ];

    const samplePayrollPeriods = [
        '2025-01', '2025-02', '2025-03', '2025-04', '2025-05', '2025-06',
        '2025-07', '2025-08', '2025-09', '2025-10', '2025-11', '2025-12',
        '2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06'
    ];

    const sampleStatuses = [
        'Draft',
        'Processing',
        'Pending Approval',
        'Approved',
        'Completed',
        'Failed'
    ];

    const statusColors = {
        'Draft': 'secondary',
        'Processing': 'info',
        'Pending Approval': 'warning',
        'Approved': 'primary',
        'Completed': 'success',
        'Failed': 'danger'
    };

    function generatePayrollRuns() {
        const runs = [];
        const clients = sampleClients;
        const periods = samplePayrollPeriods;
        const statuses = sampleStatuses;

        for (let i = 0; i < 45; i++) {
            const client = clients[Math.floor(Math.random() * clients.length)];
            const period = periods[Math.floor(Math.random() * periods.length)];
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            const employeeCount = Math.floor(Math.random() * 200) + 10;

            runs.push({
                id: i + 1,
                payrollPeriod: period,
                clientId: client.id,
                clientName: client.name,
                employeeCount: employeeCount,
                status: status,
                statusColor: statusColors[status],
                createdAt: new Date(2025, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString(),
                processedAt: status === 'Completed' || status === 'Failed'
                    ? new Date(2025, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString()
                    : null,
                totalGross: Math.floor(Math.random() * 5000000) + 100000,
                totalNet: Math.floor(Math.random() * 4500000) + 80000
            });
        }

        return runs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    const allPayrollRuns = generatePayrollRuns();

    function simulateDelay(ms = 500) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function simulateError(shouldError = false) {
        if (shouldError) {
            return Promise.reject(new Error('Failed to fetch payroll runs. Please try again.'));
        }
        return Promise.resolve();
    }

    return {
        async getPayrollRuns(filters = {}) {
            await simulateDelay(600);
            await simulateError(false);

            let filtered = [...allPayrollRuns];

            if (filters.clientId) {
                filtered = filtered.filter(run => run.clientId === parseInt(filters.clientId, 10));
            }

            if (filters.payrollPeriod) {
                filtered = filtered.filter(run => run.payrollPeriod === filters.payrollPeriod);
            }

            if (filters.status) {
                filtered = filtered.filter(run => run.status === filters.status);
            }

            return {
                data: filtered,
                total: filtered.length
            };
        },

        async getClients() {
            await simulateDelay(200);
            return [...sampleClients];
        },

        async getPayrollPeriods() {
            await simulateDelay(200);
            return [...samplePayrollPeriods];
        },

        async getStatuses() {
            await simulateDelay(200);
            return [...sampleStatuses];
        },

        async getPayrollRunById(id) {
            await simulateDelay(300);
            const run = allPayrollRuns.find(r => r.id === parseInt(id, 10));
            if (!run) {
                throw new Error('Payroll run not found');
            }
            return { ...run };
        },

        getStatusColor(status) {
            return statusColors[status] || 'secondary';
        }
    };
})();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = PayrollService;
}