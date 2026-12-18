const ComplianceService = (function () {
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
    const approvalStatuses = ['Pending Expert Sign-off', 'Approved'];

    const sampleStatutorySetups = [
        {
            id: 1,
            clientId: 1,
            clientName: 'Acme Corporation',
            establishmentId: 1,
            establishmentName: 'Acme HQ - Mumbai',
            state: 'Maharashtra',
            statutoryType: 'EPF',
            applicable: 'Yes',
            effectiveDate: '2025-01-01',
            approvalStatus: 'Approved',
            createdAt: '2025-01-15T10:30:00Z',
            updatedAt: '2025-02-10T14:20:00Z'
        },
        {
            id: 2,
            clientId: 1,
            clientName: 'Acme Corporation',
            establishmentId: 1,
            establishmentName: 'Acme HQ - Mumbai',
            state: 'Maharashtra',
            statutoryType: 'ESI',
            applicable: 'Yes',
            effectiveDate: '2025-01-01',
            approvalStatus: 'Approved',
            createdAt: '2025-01-15T10:30:00Z',
            updatedAt: '2025-02-10T14:20:00Z'
        },
        {
            id: 3,
            clientId: 1,
            clientName: 'Acme Corporation',
            establishmentId: 1,
            establishmentName: 'Acme HQ - Mumbai',
            state: 'Maharashtra',
            statutoryType: 'PT',
            applicable: 'Yes',
            effectiveDate: '2025-04-01',
            approvalStatus: 'Pending Expert Sign-off',
            createdAt: '2025-03-20T09:15:00Z',
            updatedAt: '2025-03-20T09:15:00Z'
        },
        {
            id: 4,
            clientId: 1,
            clientName: 'Acme Corporation',
            establishmentId: 2,
            establishmentName: 'Acme Branch - Pune',
            state: 'Maharashtra',
            statutoryType: 'EPF',
            applicable: 'Yes',
            effectiveDate: '2025-01-01',
            approvalStatus: 'Approved',
            createdAt: '2025-01-15T10:30:00Z',
            updatedAt: '2025-02-10T14:20:00Z'
        },
        {
            id: 5,
            clientId: 2,
            clientName: 'Globex Industries',
            establishmentId: 3,
            establishmentName: 'Globex Factory - Chennai',
            state: 'Tamil Nadu',
            statutoryType: 'EPF',
            applicable: 'Yes',
            effectiveDate: '2025-01-01',
            approvalStatus: 'Approved',
            createdAt: '2025-01-10T11:00:00Z',
            updatedAt: '2025-02-05T16:45:00Z'
        },
        {
            id: 6,
            clientId: 2,
            clientName: 'Globex Industries',
            establishmentId: 3,
            establishmentName: 'Globex Factory - Chennai',
            state: 'Tamil Nadu',
            statutoryType: 'ESI',
            applicable: 'No',
            effectiveDate: '2025-01-01',
            approvalStatus: 'Approved',
            createdAt: '2025-01-10T11:00:00Z',
            updatedAt: '2025-02-05T16:45:00Z'
        },
        {
            id: 7,
            clientId: 2,
            clientName: 'Globex Industries',
            establishmentId: 4,
            establishmentName: 'Globex Office - Bangalore',
            state: 'Karnataka',
            statutoryType: 'PT',
            applicable: 'Yes',
            effectiveDate: '2025-04-01',
            approvalStatus: 'Pending Expert Sign-off',
            createdAt: '2025-03-25T14:30:00Z',
            updatedAt: '2025-03-25T14:30:00Z'
        },
        {
            id: 8,
            clientId: 3,
            clientName: 'Initech Solutions',
            establishmentId: 5,
            establishmentName: 'Initech Campus - Hyderabad',
            state: 'Telangana',
            statutoryType: 'EPF',
            applicable: 'Yes',
            effectiveDate: '2025-01-01',
            approvalStatus: 'Approved',
            createdAt: '2025-01-05T08:45:00Z',
            updatedAt: '2025-01-20T12:00:00Z'
        },
        {
            id: 9,
            clientId: 3,
            clientName: 'Initech Solutions',
            establishmentId: 5,
            establishmentName: 'Initech Campus - Hyderabad',
            state: 'Telangana',
            statutoryType: 'LWF',
            applicable: 'Not Confirmed',
            effectiveDate: '2025-07-01',
            approvalStatus: 'Pending Expert Sign-off',
            createdAt: '2025-06-15T10:00:00Z',
            updatedAt: '2025-06-15T10:00:00Z'
        },
        {
            id: 10,
            clientId: 4,
            clientName: 'Wayne Enterprises',
            establishmentId: 6,
            establishmentName: 'Wayne HQ - Delhi',
            state: 'Delhi',
            statutoryType: 'EPF',
            applicable: 'Yes',
            effectiveDate: '2025-01-01',
            approvalStatus: 'Approved',
            createdAt: '2025-01-12T09:30:00Z',
            updatedAt: '2025-02-15T11:20:00Z'
        },
        {
            id: 11,
            clientId: 4,
            clientName: 'Wayne Enterprises',
            establishmentId: 6,
            establishmentName: 'Wayne HQ - Delhi',
            state: 'Delhi',
            statutoryType: 'ESI',
            applicable: 'Yes',
            effectiveDate: '2025-01-01',
            approvalStatus: 'Pending Expert Sign-off',
            createdAt: '2025-01-12T09:30:00Z',
            updatedAt: '2025-02-15T11:20:00Z'
        },
        {
            id: 12,
            clientId: 5,
            clientName: 'Stark Industries',
            establishmentId: 8,
            establishmentName: 'Stark Tower - Mumbai',
            state: 'Maharashtra',
            statutoryType: 'EPF',
            applicable: 'Yes',
            effectiveDate: '2025-01-01',
            approvalStatus: 'Approved',
            createdAt: '2025-01-08T13:15:00Z',
            updatedAt: '2025-02-01T10:45:00Z'
        },
        {
            id: 13,
            clientId: 5,
            clientName: 'Stark Industries',
            establishmentId: 9,
            establishmentName: 'Stark R&D - Pune',
            state: 'Maharashtra',
            statutoryType: 'PT',
            applicable: 'Yes',
            effectiveDate: '2025-04-01',
            approvalStatus: 'Pending Expert Sign-off',
            createdAt: '2025-03-28T16:20:00Z',
            updatedAt: '2025-03-28T16:20:00Z'
        },
        {
            id: 14,
            clientId: 5,
            clientName: 'Stark Industries',
            establishmentId: 8,
            establishmentName: 'Stark Tower - Mumbai',
            state: 'Maharashtra',
            statutoryType: 'LWF',
            applicable: 'No',
            effectiveDate: '2025-01-01',
            approvalStatus: 'Approved',
            createdAt: '2025-01-08T13:15:00Z',
            updatedAt: '2025-02-01T10:45:00Z'
        }
    ];

    let nextSetupId = 15;

    function simulateDelay(ms = 500) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function simulateError(shouldError = false) {
        if (shouldError) {
            return Promise.reject(new Error('Failed to fetch statutory setups. Please try again.'));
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

        async getStatutoryTypes() {
            await simulateDelay(100);
            return [...statutoryTypes];
        },

        async getApplicableOptions() {
            await simulateDelay(100);
            return [...applicableOptions];
        },

        async getApprovalStatuses() {
            await simulateDelay(100);
            return [...approvalStatuses];
        },

        async getStatutorySetups(filters = {}) {
            await simulateDelay(500);
            await simulateError(false);

            let filtered = [...sampleStatutorySetups];

            if (filters.clientId) {
                filtered = filtered.filter(s => s.clientId === parseInt(filters.clientId, 10));
            }

            if (filters.statutoryType) {
                filtered = filtered.filter(s => s.statutoryType === filters.statutoryType);
            }

            if (filters.approvalStatus) {
                filtered = filtered.filter(s => s.approvalStatus === filters.approvalStatus);
            }

            return {
                data: filtered,
                total: filtered.length
            };
        },

        async createStatutorySetup(data) {
            await simulateDelay(600);
            await simulateError(false);

            const client = sampleClients.find(c => c.id === parseInt(data.clientId, 10));
            const establishment = sampleEstablishments.find(e => e.id === parseInt(data.establishmentId, 10));

            const newSetup = {
                id: nextSetupId++,
                clientId: parseInt(data.clientId, 10),
                clientName: client?.name || 'Unknown Client',
                establishmentId: parseInt(data.establishmentId, 10),
                establishmentName: establishment?.name || 'Unknown Establishment',
                state: establishment?.state || data.state,
                statutoryType: data.statutoryType,
                applicable: data.applicable,
                effectiveDate: data.effectiveDate,
                approvalStatus: 'Pending Expert Sign-off',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            sampleStatutorySetups.push(newSetup);
            return { ...newSetup };
        },

        async updateStatutorySetup(id, data) {
            await simulateDelay(600);
            await simulateError(false);

            const index = sampleStatutorySetups.findIndex(s => s.id === parseInt(id, 10));
            if (index === -1) {
                throw new Error('Statutory setup not found');
            }

            const client = sampleClients.find(c => c.id === parseInt(data.clientId, 10));
            const establishment = sampleEstablishments.find(e => e.id === parseInt(data.establishmentId, 10));

            const existingSetup = sampleStatutorySetups[index];
            
            const updatedSetup = {
                id: parseInt(id, 10),
                clientId: parseInt(data.clientId, 10),
                clientName: client?.name || 'Unknown Client',
                establishmentId: parseInt(data.establishmentId, 10),
                establishmentName: establishment?.name || 'Unknown Establishment',
                state: establishment?.state || data.state,
                statutoryType: data.statutoryType,
                applicable: data.applicable,
                effectiveDate: data.effectiveDate,
                approvalStatus: existingSetup.approvalStatus,
                createdAt: existingSetup.createdAt,
                updatedAt: new Date().toISOString()
            };

            sampleStatutorySetups[index] = updatedSetup;
            return { ...updatedSetup };
        }
    };
})();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = ComplianceService;
}