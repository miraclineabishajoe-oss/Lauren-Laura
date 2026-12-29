const InvoiceDetailPage = (function () {
    let currentInvoiceNumber = null;

    const elements = {
        invoiceNumber: null,
        invoiceDate: null,
        clientName: null,
        establishment: null,
        billingPeriod: null,
        dueDate: null,
        lineItemsContainer: null,
        taxAmount: null,
        totalAmount: null,
        paymentStatus: null
    };

    function initElements() {
        elements.invoiceNumber = document.getElementById('detail-invoice-number');
        elements.invoiceDate = document.getElementById('detail-invoice-date');
        elements.clientName = document.getElementById('detail-client-name');
        elements.establishment = document.getElementById('detail-establishment');
        elements.billingPeriod = document.getElementById('detail-billing-period');
        elements.dueDate = document.getElementById('detail-due-date');
        elements.lineItemsContainer = document.getElementById('line-items-data-table');
        elements.taxAmount = document.getElementById('summary-tax-amount');
        elements.totalAmount = document.getElementById('summary-total-amount');
        elements.paymentStatus = document.getElementById('summary-payment-status');
    }

    function showMessage(message) {
        elements.lineItemsContainer.innerHTML = `
            <div class="text-center py-4 text-muted">
                <i class="bi bi-exclamation-triangle text-danger me-1"></i>
                ${escapeHtml(message)}
            </div>
        `;
    }

    async function loadInvoice(invoiceNumber) {
        currentInvoiceNumber = invoiceNumber;
        try {
            const invoice = await BillingService.getInvoiceById(invoiceNumber);

            elements.invoiceNumber.textContent = invoice.invoiceNumber;
            elements.invoiceDate.textContent = formatDate(invoice.invoiceDate);
            elements.clientName.textContent = invoice.clientName;
            elements.establishment.textContent = invoice.establishment;
            elements.billingPeriod.textContent = invoice.billingPeriod;
            elements.dueDate.textContent = formatDate(invoice.dueDate);
            elements.taxAmount.textContent = formatCurrency(invoice.taxAmount);
            elements.totalAmount.textContent = formatCurrency(invoice.totalAmount);
            elements.paymentStatus.className = `badge bg-${getPaymentStatusBadgeClass(invoice.paymentStatus)}`;
            elements.paymentStatus.textContent = invoice.paymentStatus;

            // Render line items using reusable data table
            const columns = [
                { key: 'description', label: 'Description' },
                { key: 'quantity', label: 'Quantity' },
                { key: 'rate', label: 'Rate' },
                { key: 'amount', label: 'Amount' }
            ];

            const rows = (invoice.lineItems || []).map(item => ({
                description: item.description,
                quantity: item.quantity,
                rate: formatCurrency(item.rate),
                amount: formatCurrency(item.amount)
            }));

            await renderDataTable('line-items-data-table', columns, rows);

        } catch (error) {
            console.error('Failed to load invoice:', error);
            showMessage('Invoice not found.');
        }
    }

    function formatCurrency(amount) {
        return amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    }

    function getPaymentStatusBadgeClass(status) {
        const classMap = {
            'Paid': 'success',
            'Pending': 'warning',
            'Partially Paid': 'info',
            'Overdue': 'danger'
        };
        return classMap[status] || 'secondary';
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function bindEvents() {
        // Delegate click on the shared header button since component-loader injects it asynchronously
        document.addEventListener('click', (event) => {
            const actionBtn = event.target.closest('#ph-action');
            if (actionBtn) {
                window.location.href = 'invoices.html';
            }
        });

        const urlParams = new URLSearchParams(window.location.search);
        const invoiceNumber = urlParams.get('invoiceNumber');

        if (invoiceNumber) {
            loadInvoice(invoiceNumber);
        } else {
            showMessage('No invoice number specified.');
        }
    }

    function init() {
        initElements();
        bindEvents();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    return { init };
})();