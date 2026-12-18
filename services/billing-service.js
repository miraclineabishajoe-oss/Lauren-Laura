const BillingService = (function () {
    const sampleClients = [
        { id: 1, name: 'Acme Corporation' },
        { id: 2, name: 'Globex Industries' },
        { id: 3, name: 'Initech Solutions' },
        { id: 4, name: 'Wayne Enterprises' },
        { id: 5, name: 'Stark Industries' }
    ];

    const sampleInvoices = [
        {
            invoiceNumber: 'INV-001',
            clientId: 1,
            clientName: 'Acme Corporation',
            establishment: 'Acme HQ - Mumbai',
            billingPeriod: '2025-01',
            invoiceDate: '2025-01-15',
            dueDate: '2025-02-15',
            lineItems: [
                { description: 'Consulting Services', quantity: 10, rate: 100.00, amount: 1000.00 },
                { description: 'Consulting Services (Additional)', quantity: 5, rate: 100.00, amount: 500.00 }
            ],
            taxAmount: 150.00,
            totalAmount: 1650.00,
            paymentStatus: 'Paid'
        },
        {
            invoiceNumber: 'INV-002',
            clientId: 1,
            clientName: 'Acme Corporation',
            establishment: 'Acme HQ - Mumbai',
            billingPeriod: '2025-02',
            invoiceDate: '2025-02-10',
            dueDate: '2025-03-12',
            lineItems: [
                { description: 'Software License', quantity: 1, rate: 500.00, amount: 500.00 },
                { description: 'Implementation Services', quantity: 20, rate: 150.00, amount: 3000.00 }
            ],
            taxAmount: 450.00,
            totalAmount: 3950.00,
            paymentStatus: 'Pending'
        },
        {
            invoiceNumber: 'INV-003',
            clientId: 2,
            clientName: 'Globex Industries',
            establishment: 'Globex Factory - Chennai',
            billingPeriod: '2025-01',
            invoiceDate: '2025-01-20',
            dueDate: '2025-02-18',
            lineItems: [
                { description: 'Maintenance Contract', quantity: 12, rate: 75.00, amount: 900.00 }
            ],
            taxAmount: 135.00,
            totalAmount: 1035.00,
            paymentStatus: 'Partially Paid'
        },
        {
            invoiceNumber: 'INV-004',
            clientId: 2,
            clientName: 'Globex Industries',
            establishment: 'Globex Office - Bangalore',
            billingPeriod: '2025-03',
            invoiceDate: '2025-03-01',
            dueDate: '2025-04-01',
            lineItems: [
                { description: 'Consulting Services', quantity: 15, rate: 200.00, amount: 3000.00 },
                { description: 'Consulting Services (Additional)', quantity: 10, rate: 200.00, amount: 2000.00 }
            ],
            taxAmount: 750.00,
            totalAmount: 5750.00,
            paymentStatus: 'Overdue'
        },
        {
            invoiceNumber: 'INV-005',
            clientId: 3,
            clientName: 'Initech Solutions',
            establishment: 'Initech Campus - Hyderabad',
            billingPeriod: '2025-02',
            invoiceDate: '2025-02-15',
            dueDate: '2025-03-18',
            lineItems: [
                { description: 'Consulting Services', quantity: 8, rate: 120.00, amount: 960.00 },
                { description: 'Implementation Services', quantity: 15, rate: 100.00, amount: 1500.00 },
                { description: 'Training Services', quantity: 10, rate: 75.00, amount: 750.00 }
            ],
            taxAmount: 342.00,
            totalAmount: 3252.00,
            paymentStatus: 'Paid'
        },
        {
            invoiceNumber: 'INV-006',
            clientId: 3,
            clientName: 'Initech Solutions',
            establishment: 'Initech Campus - Hyderabad',
            billingPeriod: '2025-04',
            invoiceDate: '2025-04-10',
            dueDate: '2025-05-20',
            lineItems: [
                { description: 'Support Services', quantity: 12, rate: 90.00, amount: 1080.00 }
            ],
            taxAmount: 162.00,
            totalAmount: 1242.00,
            paymentStatus: 'Partially Paid'
        },
        {
            invoiceNumber: 'INV-007',
            clientId: 4,
            clientName: 'Wayne Enterprises',
            establishment: 'Wayne HQ - Delhi',
            billingPeriod: '2025-01',
            invoiceDate: '2025-01-25',
            dueDate: '2025-02-24',
            lineItems: [
                { description: 'Consulting Services', quantity: 25, rate: 180.00, amount: 4500.00 }
            ],
            taxAmount: 675.00,
            totalAmount: 5175.00,
            paymentStatus: 'Overdue'
        },
        {
            invoiceNumber: 'INV-008',
            clientId: 4,
            clientName: 'Wayne Enterprises',
            establishment: 'Wayne HQ - Delhi',
            billingPeriod: '2025-02',
            invoiceDate: '2025-02-20',
            dueDate: '2025-03-22',
            lineItems: [
                { description: 'Software License', quantity: 3, rate: 800.00, amount: 2400.00 },
                { description: 'Implementation Services', quantity: 40, rate: 100.00, amount: 4000.00 }
            ],
            taxAmount: 960.00,
            totalAmount: 7360.00,
            paymentStatus: 'Pending'
        },
        {
            invoiceNumber: 'INV-009',
            clientId: 5,
            clientName: 'Stark Industries',
            establishment: 'Stark Tower - Mumbai',
            billingPeriod: '2025-03',
            invoiceDate: '2025-03-15',
            dueDate: '2025-04-20',
            lineItems: [
                { description: 'Consulting Services', quantity: 30, rate: 150.00, amount: 4500.00 }
            ],
            taxAmount: 675.00,
            totalAmount: 5175.00,
            paymentStatus: 'Paid'
        },
        {
            invoiceNumber: 'INV-010',
            clientId: 5,
            clientName: 'Stark Industries',
            establishment: 'Stark Tower - Mumbai',
            billingPeriod: '2025-04',
            invoiceDate: '2025-04-25',
            dueDate: '2025-05-25',
            lineItems: [
                { description: 'Consulting Services', quantity: 20, rate: 150.00, amount: 3000.00 },
                { description: 'Implementation Services', quantity: 25, rate: 100.00, amount: 2500.00 }
            ],
            taxAmount: 550.00,
            totalAmount: 6050.00,
            paymentStatus: 'Partially Paid'
        }
    ];

    function simulateDelay(ms = 500) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function simulateError(shouldError = false) {
        if (shouldError) {
            return Promise.reject(new Error('Failed to fetch invoices. Please try again.'));
        }
        return Promise.resolve();
    }

    return {
        async getInvoices(filters = {}) {
            await simulateDelay(600);
            await simulateError(false);

            let filtered = [...sampleInvoices];

            if (filters.clientId) {
                filtered = filtered.filter(i => i.clientId === parseInt(filters.clientId, 10));
            }

            if (filters.billingPeriod) {
                filtered = filtered.filter(i => i.billingPeriod === filters.billingPeriod);
            }

            if (filters.paymentStatus) {
                filtered = filtered.filter(i => i.paymentStatus === filters.paymentStatus);
            }

            return {
                data: filtered,
                total: filtered.length
            };
        },

        async getInvoiceById(invoiceNumber) {
            await simulateDelay(300);
            await simulateError(false);
            const invoice = sampleInvoices.find(i => i.invoiceNumber === invoiceNumber);
            if (!invoice) {
                throw new Error('Invoice not found');
            }
            return { ...invoice };
        }
    };
})();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = BillingService;
}