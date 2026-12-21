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
        'Failed': 'danger',
        'Sent Back': 'warning',
        'Active': 'success',
        'Historical': 'secondary',
        'Scheduled': 'info',
        'Inactive': 'dark'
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

    const samplePayrollRunLines = {
        1: [
            { employeeId: 'EMP-001', employeeName: 'Sarah Mitchell', gross: '$6,500.00', deductions: '$920.00', net: '$5,580.00', status: 'Pending Approval' },
            { employeeId: 'EMP-002', employeeName: 'James Carter', gross: '$5,800.00', deductions: '$780.00', net: '$5,020.00', status: 'Pending Approval' },
            { employeeId: 'EMP-003', employeeName: 'Emily Rodriguez', gross: '$7,200.00', deductions: '$1,050.00', net: '$6,150.00', status: 'Pending Approval' },
            { employeeId: 'EMP-004', employeeName: 'Michael Chen', gross: '$5,400.00', deductions: '$710.00', net: '$4,690.00', status: 'Pending Approval' },
            { employeeId: 'EMP-005', employeeName: 'Lisa Thompson', gross: '$6,100.00', deductions: '$840.00', net: '$5,260.00', status: 'Approved' }
        ],
        2: [
            { employeeId: 'EMP-010', employeeName: 'David Park', gross: '$8,000.00', deductions: '$1,200.00', net: '$6,800.00', status: 'Pending Approval' },
            { employeeId: 'EMP-011', employeeName: 'Amanda Foster', gross: '$6,400.00', deductions: '$890.00', net: '$5,510.00', status: 'Approved' },
            { employeeId: 'EMP-012', employeeName: 'Robert Kim', gross: '$5,900.00', deductions: '$760.00', net: '$5,140.00', status: 'Pending Approval' }
        ],
        3: [
            { employeeId: 'EMP-020', employeeName: 'Jennifer Wu', gross: '$7,100.00', deductions: '$980.00', net: '$6,120.00', status: 'Approved' },
            { employeeId: 'EMP-021', employeeName: 'Christopher Lee', gross: '$6,250.00', deductions: '$830.00', net: '$5,420.00', status: 'Pending Approval' },
            { employeeId: 'EMP-022', employeeName: 'Nicole Brown', gross: '$5,600.00', deductions: '$740.00', net: '$4,860.00', status: 'Pending Approval' },
            { employeeId: 'EMP-023', employeeName: 'Daniel Garcia', gross: '$6,800.00', deductions: '$950.00', net: '$5,850.00', status: 'Draft' }
        ],
        4: []
    };

    function getDefaultPayrollRunLines() {
        return [
            { employeeId: 'EMP-101', employeeName: 'Olivia Bennett', gross: '$5,200.00', deductions: '$680.00', net: '$4,520.00', status: 'Pending Approval' },
            { employeeId: 'EMP-102', employeeName: 'Noah Patel', gross: '$6,000.00', deductions: '$820.00', net: '$5,180.00', status: 'Pending Approval' },
            { employeeId: 'EMP-103', employeeName: 'Ava Morales', gross: '$4,850.00', deductions: '$610.00', net: '$4,240.00', status: 'Approved' }
        ];
    }

    const sampleAssignmentEmployees = [
        { id: 101, name: 'Sarah Mitchell', employeeId: 'EMP-001' },
        { id: 102, name: 'James Carter', employeeId: 'EMP-002' },
        { id: 103, name: 'Emily Rodriguez', employeeId: 'EMP-003' },
        { id: 104, name: 'Michael Chen', employeeId: 'EMP-004' },
        { id: 105, name: 'Lisa Thompson', employeeId: 'EMP-005' },
        { id: 201, name: 'David Park', employeeId: 'EMP-010' },
        { id: 202, name: 'Amanda Foster', employeeId: 'EMP-011' }
    ];

    const sampleAssignmentStatuses = [
        'Active',
        'Historical',
        'Scheduled',
        'Inactive'
    ];

    const sampleSalaryAssignments = [
        {
            id: 1,
            employeeDbId: 101,
            employeeId: 'EMP-001',
            employeeName: 'Sarah Mitchell',
            clientId: 1,
            clientName: 'Acme Corporation',
            structureId: 1,
            structureName: 'Executive Management Structure',
            effectiveFrom: '2026-01-01',
            effectiveTo: '2026-06-30',
            status: 'Historical'
        },
        {
            id: 2,
            employeeDbId: 101,
            employeeId: 'EMP-001',
            employeeName: 'Sarah Mitchell',
            clientId: 1,
            clientName: 'Acme Corporation',
            structureId: 2,
            structureName: 'Senior Engineer Structure',
            effectiveFrom: '2026-07-01',
            effectiveTo: '',
            status: 'Active'
        },
        {
            id: 3,
            employeeDbId: 102,
            employeeId: 'EMP-002',
            employeeName: 'James Carter',
            clientId: 2,
            clientName: 'Globex Industries',
            structureId: 2,
            structureName: 'Senior Engineer Structure',
            effectiveFrom: '2026-04-01',
            effectiveTo: '',
            status: 'Active'
        },
        {
            id: 4,
            employeeDbId: 103,
            employeeId: 'EMP-003',
            employeeName: 'Emily Rodriguez',
            clientId: 3,
            clientName: 'Initech Solutions',
            structureId: 3,
            structureName: 'Sales Team Structure',
            effectiveFrom: '2026-03-01',
            effectiveTo: '',
            status: 'Active'
        },
        {
            id: 5,
            employeeDbId: 104,
            employeeId: 'EMP-004',
            employeeName: 'Michael Chen',
            clientId: 4,
            clientName: 'Wayne Enterprises',
            structureId: 4,
            structureName: 'Junior Developer Structure',
            effectiveFrom: '2026-02-01',
            effectiveTo: '2026-08-31',
            status: 'Historical'
        },
        {
            id: 6,
            employeeDbId: 105,
            employeeId: 'EMP-005',
            employeeName: 'Lisa Thompson',
            clientId: 5,
            clientName: 'Stark Industries',
            structureId: 5,
            structureName: 'HR & Admin Structure',
            effectiveFrom: '2026-05-01',
            effectiveTo: '',
            status: 'Active'
        }
    ];

    let nextAssignmentId = 7;

    function isValidIsoDate(dateStr) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr || '')) {
            return false;
        }
        const [year, month, day] = dateStr.split('-').map(Number);
        const dt = new Date(Date.UTC(year, month - 1, day));
        return dt.getUTCFullYear() === year && dt.getUTCMonth() === month - 1 && dt.getUTCDate() === day;
    }

    function getPreviousDayIso(isoDate) {
        const [year, month, day] = isoDate.split('-').map(Number);
        const prev = new Date(Date.UTC(year, month - 1, day));
        prev.setUTCDate(prev.getUTCDate() - 1);
        const y = prev.getUTCFullYear();
        const m = String(prev.getUTCMonth() + 1).padStart(2, '0');
        const d = String(prev.getUTCDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    function dateRangesOverlap(startA, endA, startB, endB) {
        const effectiveEndA = endA || '9999-12-31';
        const effectiveEndB = endB || '9999-12-31';
        return startA <= effectiveEndB && startB <= effectiveEndA;
    }

    function validateAssignmentPayload(data) {
        if (!data.employeeDbId) {
            throw new Error('Employee is required.');
        }
        if (!data.clientId) {
            throw new Error('Client is required.');
        }
        if (!data.structureId) {
            throw new Error('Salary structure is required.');
        }
        if (!data.effectiveFrom || !isValidIsoDate(data.effectiveFrom)) {
            throw new Error('A valid Effective From date is required.');
        }
        if (data.effectiveTo && !isValidIsoDate(data.effectiveTo)) {
            throw new Error('Effective To date must be valid.');
        }
        if (data.effectiveTo && data.effectiveTo < data.effectiveFrom) {
            throw new Error('Effective To cannot be earlier than Effective From.');
        }
        if (!data.status || !sampleAssignmentStatuses.includes(data.status)) {
            throw new Error('A valid status is required.');
        }
    }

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
        },

        async getPayrollRunReview(runId) {
            await simulateDelay(500);
            await simulateError(false);

            const parsedId = parseInt(runId, 10);
            if (isNaN(parsedId)) {
                throw new Error('Invalid payroll run ID.');
            }

            const run = allPayrollRuns.find(r => r.id === parsedId);
            if (!run) {
                throw new Error('Payroll run not found.');
            }

            const lines = Object.prototype.hasOwnProperty.call(samplePayrollRunLines, parsedId)
                ? samplePayrollRunLines[parsedId]
                : getDefaultPayrollRunLines();

            return {
                run: {
                    ...run,
                    statusColor: statusColors[run.status] || 'secondary',
                    reviewComment: run.reviewComment || ''
                },
                lines: lines.map(line => ({ ...line }))
            };
        },

        async approvePayrollRun(runId) {
            await simulateDelay(400);
            await simulateError(false);

            const parsedId = parseInt(runId, 10);
            const run = allPayrollRuns.find(r => r.id === parsedId);
            if (!run) {
                throw new Error('Payroll run not found.');
            }

            run.status = 'Approved';
            run.statusColor = statusColors['Approved'];

            return {
                ...run,
                reviewComment: run.reviewComment || ''
            };
        },

        async sendBackPayrollRun(runId, comment) {
            await simulateDelay(400);
            await simulateError(false);

            const trimmedComment = (comment || '').trim();
            if (!trimmedComment) {
                throw new Error('A comment is required to send back this payroll run.');
            }

            const parsedId = parseInt(runId, 10);
            const run = allPayrollRuns.find(r => r.id === parsedId);
            if (!run) {
                throw new Error('Payroll run not found.');
            }

            run.status = 'Sent Back';
            run.statusColor = statusColors['Sent Back'];
            run.reviewComment = trimmedComment;

            return { ...run };
        },

        async getAssignmentEmployees() {
            await simulateDelay(200);
            return sampleAssignmentEmployees.map(emp => ({ ...emp }));
        },

        async getAssignmentStatuses() {
            await simulateDelay(150);
            return [...sampleAssignmentStatuses];
        },

        async getSalaryAssignments(filters = {}) {
            await simulateDelay(450);
            await simulateError(false);

            let filtered = sampleSalaryAssignments.map(a => ({ ...a }));

            if (filters.clientId) {
                filtered = filtered.filter(a => a.clientId === parseInt(filters.clientId, 10));
            }

            if (filters.structureId) {
                filtered = filtered.filter(a => a.structureId === parseInt(filters.structureId, 10));
            }

            if (filters.status) {
                filtered = filtered.filter(a => a.status === filters.status);
            }

            filtered.sort((a, b) => {
                if (a.employeeName !== b.employeeName) {
                    return a.employeeName.localeCompare(b.employeeName);
                }
                return b.effectiveFrom.localeCompare(a.effectiveFrom);
            });

            return {
                data: filtered,
                total: filtered.length
            };
        },

        async getEmployeeAssignmentHistory(employeeDbId) {
            await simulateDelay(300);
            const parsedEmployeeId = parseInt(employeeDbId, 10);
            return sampleSalaryAssignments
                .filter(a => a.employeeDbId === parsedEmployeeId)
                .sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom))
                .map(a => ({ ...a }));
        },

        async addSalaryAssignment(data) {
            await simulateDelay(500);
            await simulateError(false);

            validateAssignmentPayload(data);

            const employeeDbId = parseInt(data.employeeDbId, 10);
            const clientId = parseInt(data.clientId, 10);
            const structureId = parseInt(data.structureId, 10);

            const employee = sampleAssignmentEmployees.find(e => e.id === employeeDbId);
            const client = sampleClients.find(c => c.id === clientId);
            const structure = sampleSalaryStructures.find(s => s.id === structureId);

            if (!employee) {
                throw new Error('Selected employee was not found.');
            }
            if (!client) {
                throw new Error('Selected client was not found.');
            }
            if (!structure) {
                throw new Error('Selected salary structure was not found.');
            }

            const employeeAssignments = sampleSalaryAssignments.filter(a => a.employeeDbId === employeeDbId);

            // Identify an open-ended Active assignment that starts strictly before the new assignment.
            // It will be preserved as Historical and closed the day before the new Effective From date.
            const priorOpenActive = employeeAssignments.find(a =>
                a.status === 'Active' &&
                !a.effectiveTo &&
                a.effectiveFrom < data.effectiveFrom
            );

            // Check overlap against all other assignments for this employee.
            for (const existing of employeeAssignments) {
                if (priorOpenActive && existing.id === priorOpenActive.id) {
                    continue;
                }
                if (dateRangesOverlap(data.effectiveFrom, data.effectiveTo, existing.effectiveFrom, existing.effectiveTo)) {
                    throw new Error(
                        `Overlapping assignment period detected for ${employee.name} (${existing.effectiveFrom} to ${existing.effectiveTo || 'Present'}).`
                    );
                }
            }

            let closedPrevious = null;
            if (priorOpenActive) {
                priorOpenActive.effectiveTo = getPreviousDayIso(data.effectiveFrom);
                priorOpenActive.status = 'Historical';
                closedPrevious = { ...priorOpenActive };
            }

            const newAssignment = {
                id: nextAssignmentId++,
                employeeDbId: employee.id,
                employeeId: employee.employeeId,
                employeeName: employee.name,
                clientId: client.id,
                clientName: client.name,
                structureId: structure.id,
                structureName: structure.name,
                effectiveFrom: data.effectiveFrom,
                effectiveTo: data.effectiveTo || '',
                status: data.status
            };

            sampleSalaryAssignments.push(newAssignment);

            return {
                assignment: { ...newAssignment },
                closedPrevious: closedPrevious
            };
        },

        async updateSalaryAssignment(id, data) {
            await simulateDelay(500);
            await simulateError(false);

            const parsedId = parseInt(id, 10);
            const existing = sampleSalaryAssignments.find(a => a.id === parsedId);
            if (!existing) {
                throw new Error('Salary assignment not found.');
            }

            validateAssignmentPayload(data);

            // Prevent changing which employee owns an existing assignment record
            const requestedEmployeeDbId = parseInt(data.employeeDbId, 10);
            if (requestedEmployeeDbId !== existing.employeeDbId) {
                throw new Error('Cannot change the employee of an existing salary assignment. Add a new assignment instead.');
            }

            const employeeDbId = existing.employeeDbId;
            const clientId = parseInt(data.clientId, 10);
            const structureId = parseInt(data.structureId, 10);

            const employee = sampleAssignmentEmployees.find(e => e.id === employeeDbId);
            const client = sampleClients.find(c => c.id === clientId);
            const structure = sampleSalaryStructures.find(s => s.id === structureId);

            if (!employee) {
                throw new Error('Selected employee was not found.');
            }
            if (!client) {
                throw new Error('Selected client was not found.');
            }
            if (!structure) {
                throw new Error('Selected salary structure was not found.');
            }

            // Prevent overlapping effective periods with any other assignment of the same employee
            const otherAssignments = sampleSalaryAssignments.filter(
                a => a.employeeDbId === employeeDbId && a.id !== parsedId
            );

            for (const other of otherAssignments) {
                if (dateRangesOverlap(data.effectiveFrom, data.effectiveTo, other.effectiveFrom, other.effectiveTo)) {
                    throw new Error(
                        `Overlapping assignment period detected for ${employee.name} (${other.effectiveFrom} to ${other.effectiveTo || 'Present'}).`
                    );
                }
            }

            existing.employeeDbId = employee.id;
            existing.employeeId = employee.employeeId;
            existing.employeeName = employee.name;
            existing.clientId = client.id;
            existing.clientName = client.name;
            existing.structureId = structure.id;
            existing.structureName = structure.name;
            existing.effectiveFrom = data.effectiveFrom;
            existing.effectiveTo = data.effectiveTo || '';
            existing.status = data.status;

            return { ...existing };
        }
    };
})();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = PayrollService;
}