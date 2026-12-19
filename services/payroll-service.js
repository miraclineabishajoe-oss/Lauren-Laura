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

    const sampleEmployeesByRun = {
        1: [
            { id: 101, name: 'Sarah Mitchell', employeeId: 'EMP-001' },
            { id: 102, name: 'James Carter', employeeId: 'EMP-002' },
            { id: 103, name: 'Emily Rodriguez', employeeId: 'EMP-003' },
            { id: 104, name: 'Michael Chen', employeeId: 'EMP-004' },
            { id: 105, name: 'Lisa Thompson', employeeId: 'EMP-005' }
        ],
        2: [
            { id: 201, name: 'David Park', employeeId: 'EMP-010' },
            { id: 202, name: 'Amanda Foster', employeeId: 'EMP-011' },
            { id: 203, name: 'Robert Kim', employeeId: 'EMP-012' }
        ],
        3: [
            { id: 301, name: 'Jennifer Wu', employeeId: 'EMP-020' },
            { id: 302, name: 'Christopher Lee', employeeId: 'EMP-021' },
            { id: 303, name: 'Nicole Brown', employeeId: 'EMP-022' },
            { id: 304, name: 'Daniel Garcia', employeeId: 'EMP-023' }
        ]
    };

    function getDefaultEmployees() {
        return [
            { id: 999, name: 'Sample Employee', employeeId: 'EMP-999' }
        ];
    }

    function generatePayslip(runId, employeeId) {
        const run = allPayrollRuns.find(r => r.id === parseInt(runId, 10));
        const period = run ? run.payrollPeriod : '2025-01';
        const clientName = run ? run.clientName : 'Sample Client';
        
        const earnings = [
            { label: 'Basic Salary', amount: 45000.00 },
            { label: 'House Rent Allowance', amount: 18000.00 },
            { label: 'Transport Allowance', amount: 3000.00 },
            { label: 'Medical Allowance', amount: 2500.00 },
            { label: 'Special Allowance', amount: 5000.00 }
        ];
        
        const deductions = [
            { label: 'Provident Fund', amount: 5400.00 },
            { label: 'Professional Tax', amount: 200.00 },
            { label: 'Income Tax (TDS)', amount: 4500.00 },
            { label: 'Health Insurance', amount: 1200.00 }
        ];

        const grossTotal = earnings.reduce((sum, e) => sum + e.amount, 0);
        const deductionTotal = deductions.reduce((sum, d) => sum + d.amount, 0);
        const netPay = grossTotal - deductionTotal;

        const statuses = ['Processed', 'Pending', 'Approved', 'Paid'];
        const status = statuses[Math.floor(Math.random() * statuses.length)];

        return {
            employeeId: employeeId,
            employeeName: 'Sample Employee',
            clientName: clientName,
            payPeriod: period,
            earnings: earnings,
            deductions: deductions,
            grossTotal: grossTotal,
            deductionTotal: deductionTotal,
            netPay: netPay,
            status: status,
            generatedAt: new Date().toISOString()
        };
    }

    const sampleSalaryStructures = [
        {
            id: 1,
            name: 'Executive Management Structure',
            clientId: 1,
            clientName: 'Acme Corporation',
            effectiveDate: '2025-01-01',
            status: 'Active',
            components: [
                { id: 1, name: 'Basic Salary', type: 'Earning', amount: 100000.00 },
                { id: 2, name: 'House Rent Allowance', type: 'Earning', amount: 40000.00 },
                { id: 3, name: 'Transport Allowance', type: 'Earning', amount: 8000.00 },
                { id: 4, name: 'Medical Allowance', type: 'Earning', amount: 5000.00 },
                { id: 5, name: 'Special Allowance', type: 'Earning', amount: 15000.00 },
                { id: 6, name: 'Provident Fund', type: 'Deduction', amount: 12000.00 },
                { id: 7, name: 'Professional Tax', type: 'Deduction', amount: 200.00 },
                { id: 8, name: 'Income Tax (TDS)', type: 'Deduction', amount: 15000.00 }
            ]
        },
        {
            id: 2,
            name: 'Senior Engineer Structure',
            clientId: 2,
            clientName: 'Globex Industries',
            effectiveDate: '2025-04-01',
            status: 'Active',
            components: [
                { id: 1, name: 'Basic Salary', type: 'Earning', amount: 75000.00 },
                { id: 2, name: 'House Rent Allowance', type: 'Earning', amount: 30000.00 },
                { id: 3, name: 'Transport Allowance', type: 'Earning', amount: 5000.00 },
                { id: 4, name: 'Medical Allowance', type: 'Earning', amount: 3000.00 },
                { id: 5, name: 'Skill Allowance', type: 'Earning', amount: 10000.00 },
                { id: 6, name: 'Provident Fund', type: 'Deduction', amount: 9000.00 },
                { id: 7, name: 'Professional Tax', type: 'Deduction', amount: 200.00 },
                { id: 8, name: 'Income Tax (TDS)', type: 'Deduction', amount: 8000.00 }
            ]
        },
        {
            id: 3,
            name: 'Sales Team Structure',
            clientId: 3,
            clientName: 'Initech Solutions',
            effectiveDate: '2025-07-01',
            status: 'Draft',
            components: [
                { id: 1, name: 'Basic Salary', type: 'Earning', amount: 40000.00 },
                { id: 2, name: 'House Rent Allowance', type: 'Earning', amount: 16000.00 },
                { id: 3, name: 'Transport Allowance', type: 'Earning', amount: 3000.00 },
                { id: 4, name: 'Sales Incentive', type: 'Earning', amount: 20000.00 },
                { id: 5, name: 'Provident Fund', type: 'Deduction', amount: 4800.00 },
                { id: 6, name: 'Professional Tax', type: 'Deduction', amount: 200.00 },
                { id: 7, name: 'Income Tax (TDS)', type: 'Deduction', amount: 3000.00 }
            ]
        },
        {
            id: 4,
            name: 'Junior Developer Structure',
            clientId: 4,
            clientName: 'Wayne Enterprises',
            effectiveDate: '2026-01-01',
            status: 'Inactive',
            components: [
                { id: 1, name: 'Basic Salary', type: 'Earning', amount: 35000.00 },
                { id: 2, name: 'House Rent Allowance', type: 'Earning', amount: 14000.00 },
                { id: 3, name: 'Transport Allowance', type: 'Earning', amount: 2500.00 },
                { id: 4, name: 'Medical Allowance', type: 'Earning', amount: 2000.00 },
                { id: 5, name: 'Provident Fund', type: 'Deduction', amount: 4200.00 },
                { id: 6, name: 'Professional Tax', type: 'Deduction', amount: 200.00 },
                { id: 7, name: 'Income Tax (TDS)', type: 'Deduction', amount: 1500.00 }
            ]
        },
        {
            id: 5,
            name: 'HR & Admin Structure',
            clientId: 5,
            clientName: 'Stark Industries',
            effectiveDate: '2025-10-01',
            status: 'Active',
            components: [
                { id: 1, name: 'Basic Salary', type: 'Earning', amount: 50000.00 },
                { id: 2, name: 'House Rent Allowance', type: 'Earning', amount: 20000.00 },
                { id: 3, name: 'Transport Allowance', type: 'Earning', amount: 4000.00 },
                { id: 4, name: 'Medical Allowance', type: 'Earning', amount: 3000.00 },
                { id: 5, name: 'Provident Fund', type: 'Deduction', amount: 6000.00 },
                { id: 6, name: 'Professional Tax', type: 'Deduction', amount: 200.00 },
                { id: 7, name: 'Income Tax (TDS)', type: 'Deduction', amount: 4000.00 }
            ]
        }
    ];

    let nextStructureId = 6;
    let nextComponentId = 9;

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

        async getEmployeesByPayrollRun(runId) {
            await simulateDelay(400);
            await simulateError(false);
            const employees = sampleEmployeesByRun[parseInt(runId, 10)] || getDefaultEmployees();
            return [...employees];
        },

        async getPayslip(runId, employeeId) {
            await simulateDelay(500);
            await simulateError(false);
            const payslip = generatePayslip(runId, employeeId);
            return { ...payslip };
        },

        async getSalaryStructures(filters = {}) {
            await simulateDelay(500);
            await simulateError(false);

            let filtered = [...sampleSalaryStructures];

            if (filters.clientId) {
                filtered = filtered.filter(s => s.clientId === parseInt(filters.clientId, 10));
            }

            if (filters.status) {
                filtered = filtered.filter(s => s.status === filters.status);
            }

            if (filters.search) {
                const search = filters.search.toLowerCase();
                filtered = filtered.filter(s => 
                    s.name.toLowerCase().includes(search) ||
                    s.clientName.toLowerCase().includes(search)
                );
            }

            return {
                data: filtered,
                total: filtered.length
            };
        },

        async getSalaryStructureById(id) {
            await simulateDelay(300);
            await simulateError(false);
            const structure = sampleSalaryStructures.find(s => s.id === parseInt(id, 10));
            if (!structure) {
                throw new Error('Salary structure not found');
            }
            return { ...structure, components: [...structure.components] };
        },

        async createSalaryStructure(data) {
            await simulateDelay(600);
            await simulateError(false);

            const newStructure = {
                id: nextStructureId++,
                name: data.name,
                clientId: parseInt(data.clientId, 10),
                clientName: sampleClients.find(c => c.id === parseInt(data.clientId, 10))?.name || 'Unknown Client',
                effectiveDate: data.effectiveDate,
                status: data.status,
                components: data.components.map((comp, index) => ({
                    id: nextComponentId++,
                    name: comp.name,
                    type: comp.type,
                    amount: parseFloat(comp.amount)
                }))
            };

            sampleSalaryStructures.push(newStructure);
            return { ...newStructure, components: [...newStructure.components] };
        },

        async updateSalaryStructure(id, data) {
            await simulateDelay(600);
            await simulateError(false);

            const index = sampleSalaryStructures.findIndex(s => s.id === parseInt(id, 10));
            if (index === -1) {
                throw new Error('Salary structure not found');
            }

            const updatedStructure = {
                id: parseInt(id, 10),
                name: data.name,
                clientId: parseInt(data.clientId, 10),
                clientName: sampleClients.find(c => c.id === parseInt(data.clientId, 10))?.name || 'Unknown Client',
                effectiveDate: data.effectiveDate,
                status: data.status,
                components: data.components.map((comp, index) => ({
                    id: comp.id || nextComponentId++,
                    name: comp.name,
                    type: comp.type,
                    amount: parseFloat(comp.amount)
                }))
            };

            sampleSalaryStructures[index] = updatedStructure;
            return { ...updatedStructure, components: [...updatedStructure.components] };
        },

        getStatusColor(status) {
            return statusColors[status] || 'secondary';
        }
    };
})();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = PayrollService;
}