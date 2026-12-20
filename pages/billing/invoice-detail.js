const InvoiceDetailPage = (function () {
    let currentInvoiceNumber = null;

    const elements = {
        viewModal: null,
        viewModalBody: null,
        invoiceNumber: null,
        invoiceDate: null,
        clientName: null,
        establishment: null,
        billingPeriod: null,
        dueDate: null,
        lineItemsBody: null,
        taxAmount: null,
        totalAmount: null,
        paymentStatus: null
    };

    function initElements() {
        elements.viewModal = new bootstrap.Modal(document.getElementById('view-invoice-modal'));
        elements.viewModalBody = document.getElementById('view-invoice-modal-body');
        elements.invoiceNumber = document.getElementById('detail-invoice-number');
        elements.invoiceDate = document.getElementById('detail-invoice-date');
        elements.clientName = document.getElementById('detail-client-name');
        elements.establishment = document.getElementById('detail-establishment');
        elements.billingPeriod = document.getElementById('detail-billing-period');
        elements.dueDate = document.getElementById('detail-due-date');
        elements.lineItemsBody = document.getElementById('line-items-body');
        elements.taxAmount = document.getElementById('summary-tax-amount');
        elements.totalAmount = document.getElementById('summary-total-amount');
        elements.paymentStatus = document.getElementById('summary-payment-status');
    }

    function showModal(invoiceNumber) {
        currentInvoiceNumber = invoiceNumber;
        elements.viewModal.show();
    }

    async function loadInvoice(invoiceNumber) {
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
            elements.paymentStatus.innerHTML = `<span class="badge bg-${getPaymentStatusBadgeClass(invoice.paymentStatus)}">${escapeHtml(invoice.paymentStatus)}</span>`;

            // Render line items
            elements.lineItemsBody.innerHTML = invoice.lineItems.map(item => `
                <tr>
                    <td>${escapeHtml(item.description)}</td>
                    <td>${item.quantity}</td>
                    <td>${formatCurrency(item.rate)}</td>
                    <td>${formatCurrency(item.amount)}</td>
                </tr>
            `).join('');

        } catch (error) {
            console.error('Failed to load invoice:', error);
            elements.viewModalBody.innerHTML = `
                <div class="text-center py-4">
                    <i class="bi bi-exclamation-triangle text-danger" style="font-size: 2rem;"></i>
                    <p class="mt-2">Invoice not found.</p>
                </div>
            `;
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
        const urlParams = new URLSearchParams(window.location.search);
        const invoiceNumber = urlParams.get('invoiceNumber');

        if (invoiceNumber) {
            showModal(invoiceNumber);
            loadInvoice(invoiceNumber);
        } else {
            // Fallback: show first invoice or message
            elements.viewModal.show();
            elements.viewModalBody.innerHTML = '<p>No invoice number specified.</p>';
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