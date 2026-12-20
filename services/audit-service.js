const AuditService = (function () {
    const sampleNotificationTypes = ['Payroll', 'Statutory', 'Documents', 'Billing', 'General'];

    const sampleNotifications = [
        {
            id: 1,
            title: 'Monthly Payroll Processing',
            type: 'Payroll',
            client: 'Acme Corporation',
            date: '2025-01-15',
            read: false
        },
        {
            id: 2,
            title: 'ESI Compliance Update',
            type: 'Statutory',
            client: 'Globex Industries',
            date: '2025-01-16',
            read: true
        },
        {
            id: 3,
            title: 'Document Expiry Reminder',
            type: 'Documents',
            client: 'Initech Solutions',
            date: '2025-01-17',
            read: false
        },
        {
            id: 4,
            title: 'Invoice Overdue Notice',
            type: 'Billing',
            client: 'Wayne Enterprises',
            date: '2025-01-18',
            read: false
        },
        {
            id: 5,
            title: 'System Maintenance Scheduled',
            type: 'General',
            client: 'Stark Industries',
            date: '2025-01-20',
            read: true
        },
        {
            id: 6,
            title: 'FY2025 Tax Filing Reminder',
            type: 'Statutory',
            client: 'Acme Corporation',
            date: '2025-01-22',
            read: false
        },
        {
            id: 7,
            title: 'Q1 Bonus Distribution',
            type: 'Payroll',
            client: 'Globex Industries',
            date: '2025-01-25',
            read: true
        },
        {
            id: 8,
            title: 'Policy Acknowledgment Required',
            type: 'Documents',
            client: 'Initech Solutions',
            date: '2025-01-28',
            read: false
        }
    ];

    let notificationReadStatus = {
        // Track read status by id - if id is in this set, it's read
        readIds: new Set([2, 5])
    };

    const sampleAuditRecords = [
        {
            id: 1,
            dateTime: '2025-01-15 10:30:00',
            user: 'Priya Sharma',
            client: 'Acme Corporation',
            action: 'Document created',
            record: 'Employee Handbook',
            details: 'New employee handbook version 2.0 created and published'
        },
        {
            id: 2,
            dateTime: '2025-01-16 14:15:00',
            user: 'Rajesh Kumar',
            client: 'Globex Industries',
            action: 'Document approved',
            record: 'NDA Agreement',
            details: 'NDA Agreement version 1.0 approved by legal team'
        },
        {
            id: 3,
            dateTime: '2025-01-17 09:30:00',
            user: 'Anita Desai',
            client: 'Initech Solutions',
            action: 'Document sent back',
            record: 'Service Level Agreement',
            details: 'SLA sent back for additional clauses review'
        },
        {
            id: 4,
            dateTime: '2025-01-18 11:00:00',
            user: 'Vikram Singh',
            client: 'Wayne Enterprises',
            action: 'Invoice viewed',
            record: 'INV-007',
            details: 'Invoice INV-007 viewed by finance team'
        },
        {
            id: 5,
            dateTime: '2025-01-19 15:45:00',
            user: 'Meera Patel',
            client: 'Stark Industries',
            action: 'Notification marked as read',
            record: 'Notification ID 2',
            details: 'Monthly Payroll Processing marked as read'
        },
        {
            id: 6,
            dateTime: '2025-01-20 09:00:00',
            user: 'Sneha Gupta',
            client: 'Wayne Enterprises',
            action: 'Compliance record updated',
            record: 'EPF Registration',
            details: 'EPF registration details updated with new regime'
        },
        {
            id: 7,
            dateTime: '2025-01-21 14:20:00',
            user: 'Arjun Reddy',
            client: 'Acme Corporation',
            action: 'Payroll record viewed',
            record: 'Payroll January 2025',
            details: 'January 2025 payroll details viewed by HR team'
        },
        {
            id: 8,
            dateTime: '2025-01-22 10:00:00',
            user: 'Priya Sharma',
            client: 'Globex Industries',
            action: 'Document created',
            record: 'Compliance Checklist',
            details: 'New compliance checklist version 1.1 created'
        },
        {
            id: 9,
            dateTime: '2025-01-23 16:30:00',
            user: 'Rajesh Kumar',
            client: 'Initech Solutions',
            action: 'Document approved',
            record: 'IT Security Policy',
            details: 'IT Security Policy version 2.0 approved by security team'
        },
        {
            id: 10,
            dateTime: '2025-01-24 11:15:00',
            user: 'Anita Desai',
            client: 'Wayne Enterprises',
            action: 'Notification marked as read',
            record: 'Notification ID 7',
            details: 'Q1 Bonus Distribution marked as read'
        }
    ];

    function simulateDelay(ms = 500) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function simulateError(shouldError = false) {
        if (shouldError) {
            return Promise.reject(new Error('Failed to fetch data. Please try again.'));
        }
        return Promise.resolve();
    }

    return {
        async getNotifications(filters = {}) {
            await simulateDelay(600);
            await simulateError(false);

            let filtered = [...sampleNotifications];

            if (filters.type) {
                filtered = filtered.filter(n => n.type === filters.type);
            }

            if (filters.read !== undefined) {
                if (filters.read) {
                    filtered = filtered.filter(n => notificationReadStatus.readIds.has(n.id));
                } else {
                    filtered = filtered.filter(n => !notificationReadStatus.readIds.has(n.id));
                }
            }

            return {
                data: filtered,
                total: filtered.length
            };
        },

        async markNotificationAsRead(id) {
            await simulateDelay(400);
            await simulateError(false);

            notificationReadStatus.readIds.add(id);
            return { success: true, id: id };
        },

        async getAuditHistory(filters = {}) {
            await simulateDelay(600);
            await simulateError(false);

            let filtered = [...sampleAuditRecords];

            if (filters.client) {
                filtered = filtered.filter(r => r.client === filters.client);
            }

            if (filters.user) {
                filtered = filtered.filter(r => r.user === filters.user);
            }

            if (filters.action) {
                filtered = filtered.filter(r => r.action === filters.action);
            }

            if (filters.fromDate || filters.toDate) {
                filtered = filtered.filter(r => {
                    const date = new Date(r.dateTime);
                    const from = filters.fromDate ? new Date(filters.fromDate) : new Date(0);
                    const to = filters.toDate ? new Date(filters.toDate) : new Date();
                    return date >= from && date <= to;
                });
            }

            return {
                data: filtered,
                total: filtered.length
            };
        }
    };
})();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuditService;
}