const DocumentService = (function () {
    const sampleClients = [
        { id: 1, name: 'Acme Corporation' },
        { id: 2, name: 'Globex Industries' },
        { id: 3, name: 'Initech Solutions' },
        { id: 4, name: 'Wayne Enterprises' },
        { id: 5, name: 'Stark Industries' }
    ];

    const sampleEstablishments = [
        { id: 1, clientId: 1, name: 'Acme HQ - Mumbai', state: 'Maharashtra' },
        { id: 2, clientId: 1, name: 'Acme Branch - Pune', state: 'Maharashtra' },
        { id: 3, clientId: 2, name: 'Globex Factory - Chennai', state: 'Tamil Nadu' },
        { id: 4, clientId: 2, name: 'Globex Office - Bangalore', state: 'Karnataka' },
        { id: 5, clientId: 3, name: 'Initech Campus - Hyderabad', state: 'Telangana' },
        { id: 6, clientId: 4, name: 'Wayne HQ - Delhi', state: 'Delhi' },
        { id: 7, clientId: 4, name: 'Wayne Plant - Gurgaon', state: 'Haryana' },
        { id: 8, clientId: 5, name: 'Stark Tower - Mumbai', state: 'Maharashtra' },
        { id: 9, clientId: 5, name: 'Stark R&D - Pune', state: 'Maharashtra' }
    ];

    const statutoryTypes = ['EPF', 'ESI', 'PT', 'LWF'];
    const applicableOptions = ['Yes', 'No', 'Not Confirmed'];
    const approvalStatuses = ['Pending Approval', 'Approved', 'Sent Back'];

    const sampleDocuments = [
        {
            id: 1,
            name: 'Employee Handbook',
            category: 'HR',
            clientId: 1,
            clientName: 'Acme Corporation',
            establishmentId: 1,
            establishmentName: 'Acme HQ - Mumbai',
            state: 'Maharashtra',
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
            establishmentId: 1,
            establishmentName: 'Acme HQ - Mumbai',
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
            establishmentId: 3,
            establishmentName: 'Globex Factory - Chennai',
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
            establishmentId: 3,
            establishmentName: 'Globex Factory - Chennai',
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
            establishmentId: 5,
            establishmentName: 'Initech Campus - Hyderabad',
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
            establishmentId: 5,
            establishmentName: 'Initech Campus - Hyderabad',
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
            establishmentId: 6,
            establishmentName: 'Wayne Enterprises',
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
            establishmentId: 7,
            establishmentName: 'Wayne Plant - Gurgaon',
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
            establishmentId: 8,
            establishmentName: 'Stark Tower - Mumbai',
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
        async getClients() {
            await simulateDelay(200);
            return [...sampleClients];
        },

        async getEstablishments() {
            await simulateDelay(300);
            return [...sampleEstablishments];
        },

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
        },

        async getEstablishmentsForClient(clientId) {
            await simulateDelay(300);
            await simulateError(false);
            return sampleEstablishments.filter(e => e.clientId === parseInt(clientId, 10));
        },

        async getApplicableOptions() {
            await simulateDelay(100);
            return [...applicableOptions];
        },

        async getApprovalStatuses() {
            await simulateDelay(100);
            return [...approvalStatuses];
        }
    };
})();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = DocumentService;
}