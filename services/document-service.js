const DocumentService = (function () {
    const sampleClients = [
        { id: 1, name: 'Acme Corporation' },
        { id: 2, name: 'Globex Industries' },
        { id: 3, name: 'Initech Solutions' },
        { id: 4, name: 'Wayne Enterprises' },
        { id: 5, name: 'Stark Industries' }
    ];

    const sampleCategories = ['Contract', 'Compliance', 'HR', 'Finance', 'IT', 'Operations', 'Legal'];

    const sampleDocumentStatuses = ['Pending Approval', 'Approved', 'Sent Back'];

    const sampleDocuments = [
        {
            id: 1,
            name: 'Employee Handbook',
            category: 'HR',
            clientId: 1,
            clientName: 'Acme Corporation',
            linkedRecord: 'Employee Handbook Policy',
            issueDate: '2025-01-15',
            expiryDate: '2026-01-15',
            version: '2.0',
            approvalStatus: 'Approved',
            approvalHistory: [
                {
                    previousStatus: 'N/A',
                    action: 'Initial Approval',
                    comment: 'Approved by HR Director',
                    date: '2025-01-15',
                    person: 'Priya Sharma'
                }
            ]
        },
        {
            id: 2,
            name: 'Data Privacy Policy',
            category: 'Legal',
            clientId: 1,
            clientName: 'Acme Corporation',
            linkedRecord: 'Privacy Policy v3.0',
            issueDate: '2025-02-10',
            expiryDate: '2027-02-10',
            version: '3.0',
            approvalStatus: 'Approved',
            approvalHistory: [
                {
                    previousStatus: 'N/A',
                    action: 'Initial Approval',
                    comment: 'Legal review completed',
                    date: '2025-02-10',
                    person: 'Rajesh Kumar'
                },
                {
                    previousStatus: 'Approved',
                    action: 'Renewal Approval',
                    comment: 'Updated for GDPR compliance',
                    date: '2026-02-10',
                    person: 'Anita Desai'
                }
            ]
        },
        {
            id: 3,
            name: 'NDA Agreement',
            category: 'Legal',
            clientId: 2,
            clientName: 'Globex Industries',
            linkedRecord: 'NDA Template',
            issueDate: '2025-03-01',
            expiryDate: '2026-03-01',
            version: '1.0',
            approvalStatus: 'Pending Approval',
            approvalHistory: []
        },
        {
            id: 4,
            name: 'Q4 Financial Report',
            category: 'Finance',
            clientId: 2,
            clientName: 'Globex Industries',
            linkedRecord: 'FY 2025 Financials',
            issueDate: '2025-04-01',
            expiryDate: '2025-05-01',
            version: '1.0',
            approvalStatus: 'Sent Back',
            approvalHistory: [
                {
                    previousStatus: 'Pending Approval',
                    action: 'Sent Back',
                    comment: 'Requires additional audit verification',
                    date: '2025-04-15',
                    person: 'Meera Patel'
                },
                {
                    previousStatus: 'Sent Back',
                    action: 'Resubmitted',
                    comment: 'Additional documentation provided',
                    date: '2025-04-20',
                    person: 'Karan Mehta'
                },
                {
                    previousStatus: 'Sent Back',
                    action: 'Final Approval',
                    comment: 'Approved after resubmission',
                    date: '2025-04-25',
                    person: 'Priya Sharma'
                }
            ]
        },
        {
            id: 5,
            name: 'Service Level Agreement',
            category: 'Contract',
            clientId: 3,
            clientName: 'Initech Solutions',
            linkedRecord: 'SLA Document',
            issueDate: '2025-05-15',
            expiryDate: '2026-05-15',
            version: '1.5',
            approvalStatus: 'Pending Approval',
            approvalHistory: []
        },
        {
            id: 6,
            name: 'IT Security Policy',
            category: 'IT',
            clientId: 3,
            clientName: 'Initech Solutions',
            linkedRecord: 'Security Policy v2.0',
            issueDate: '2025-06-01',
            expiryDate: '2026-06-01',
            version: '2.0',
            approvalStatus: 'Approved',
            approvalHistory: [
                {
                    previousStatus: 'N/A',
                    action: 'Initial Approval',
                    comment: 'Security team review completed',
                    date: '2025-06-01',
                    person: 'Arjun Reddy'
                }
            ]
        },
        {
            id: 7,
            name: 'Compliance Checklist',
            category: 'Compliance',
            clientId: 4,
            clientName: 'Wayne Enterprises',
            linkedRecord: 'Compliance Standards',
            issueDate: '2025-07-01',
            expiryDate: '2026-07-01',
            version: '1.0',
            approvalStatus: 'Pending Approval',
            approvalHistory: []
        },
        {
            id: 8,
            name: 'Operational Manual',
            category: 'Operations',
            clientId: 4,
            clientName: 'Wayne Enterprises',
            linkedRecord: 'Ops Manual v1.0',
            issueDate: '2025-08-01',
            expiryDate: '2026-08-01',
            version: '1.0',
            approvalStatus: 'Approved',
            approvalHistory: [
                {
                    previousStatus: 'N/A',
                    action: 'Initial Approval',
                    comment: 'Operations review completed',
                    date: '2025-08-01',
                    person: 'Sneha Gupta'
                }
            ]
        },
        {
            id: 9,
            name: 'Budget Approval',
            category: 'Finance',
            clientId: 5,
            clientName: 'Stark Industries',
            linkedRecord: 'FY 2026 Budget',
            issueDate: '2025-09-01',
            expiryDate: '2026-09-30',
            version: '1.0',
            approvalStatus: 'Sent Back',
            approvalHistory: [
                {
                    previousStatus: 'Pending Approval',
                    action: 'Sent Back',
                    comment: 'Requires CFO review',
                    date: '2025-09-15',
                    person: 'Vikram Singh'
                },
                {
                    previousStatus: 'Sent Back',
                    action: 'Resubmitted',
                    comment: 'Revised budget figures provided',
                    date: '2025-09-20',
                    person: 'Meera Patel'
                }
            ]
        }
    ];

    let nextDocumentId = 10;

    function simulateDelay(ms = 500) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function simulateError(shouldError = false) {
        if (shouldError) {
            return Promise.reject(new Error('Failed to fetch documents. Please try again.'));
        }
        return Promise.resolve();
    }

    return {
        async getDocuments(filters = {}) {
            await simulateDelay(600);
            await simulateError(false);

            let filtered = [...sampleDocuments];

            if (filters.clientId) {
                filtered = filtered.filter(d => d.clientId === parseInt(filters.clientId, 10));
            }

            if (filters.category) {
                filtered = filtered.filter(d => d.category === filters.category);
            }

            if (filters.approvalStatus) {
                filtered = filtered.filter(d => d.approvalStatus === filters.approvalStatus);
            }

            return {
                data: filtered,
                total: filtered.length
            };
        },

        async getDocumentById(id) {
            await simulateDelay(300);
            await simulateError(false);
            const document = sampleDocuments.find(d => d.id === parseInt(id, 10));
            if (!document) {
                throw new Error('Document not found');
            }
            return { ...document };
        }
    };
})();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = DocumentService;
}