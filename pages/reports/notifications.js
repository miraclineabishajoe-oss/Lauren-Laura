const NotificationsPage = (function () {
    const STATE = {
        LOADING: 'loading',
        ERROR: 'error',
        EMPTY: 'empty',
        EMPTY_FILTERED: 'empty_filtered',
        DATA: 'data'
    };

    let allNotifications = [];
    let filteredNotifications = [];
    let currentFilters = {
        type: '',
        read: '',
        client: ''
    };

    const elements = {
        filterForm: null,
        filterType: null,
        filterReadStatus: null,
        filterClient: null,
        btnApplyFilters: null,
        btnClearFilters: null,
        btnClearFiltersEmpty: null,
        btnRetry: null,
        loadingState: null,
        errorState: null,
        emptyState: null,
        emptyFilteredState: null,
        tableContainer: null,
        tableBody: null,
        notificationCount: null,
        markReadConfirmModal: null,
        confirmMarkReadBtn: null
    };

    function initElements() {
        elements.filterForm = document.getElementById('filter-form');
        elements.filterType = document.getElementById('filter-type');
        elements.filterReadStatus = document.getElementById('filter-read-status');
        elements.filterClient = document.getElementById('filter-client');
        elements.btnApplyFilters = document.getElementById('btn-apply-filters');
        elements.btnClearFilters = document.getElementById('btn-clear-filters');
        elements.btnClearFiltersEmpty = document.getElementById('btn-clear-filters-empty');
        elements.btnRetry = document.getElementById('btn-retry');
        elements.loadingState = document.getElementById('loading-state');
        elements.errorState = document.getElementById('error-state');
        elements.emptyState = document.getElementById('empty-state');
        elements.emptyFilteredState = document.getElementById('empty-filtered-state');
        elements.tableContainer = document.getElementById('table-container');
        elements.tableBody = document.getElementById('notifications-body');
        elements.notificationCount = document.getElementById('record-count');
        elements.markReadConfirmModal = new bootstrap.Modal(document.getElementById('mark-read-confirm-modal'));
        elements.confirmMarkReadBtn = document.getElementById('confirm-mark-read');
    }

    function showState(state, errorMessage = '') {
        elements.loadingState.classList.add('d-none');
        elements.errorState.classList.add('d-none');
        elements.emptyState.classList.add('d-none');
        elements.emptyFilteredState.classList.add('d-none');
        elements.tableContainer.classList.add('d-none');

        switch (state) {
            case STATE.LOADING:
                elements.loadingState.classList.remove('d-none');
                break;
            case STATE.ERROR:
                elements.errorMessage.textContent = errorMessage || 'An error occurred while fetching notifications.';
                elements.errorState.classList.remove('d-none');
                break;
            case STATE.EMPTY:
                elements.emptyState.classList.remove('d-none');
                break;
            case STATE.EMPTY_FILTERED:
                elements.emptyFilteredState.classList.remove('d-none');
                break;
            case STATE.DATA:
                elements.tableContainer.classList.remove('d-none');
                break;
        }
    }

    async function loadFilterOptions() {
        const types = ['All Types', ...['Payroll', 'Statutory', 'Documents', 'Billing', 'General']];
        const readStatuses = ['All Statuses', 'Read', 'Unread'];

        populateSelect(elements.filterType, types, null, null, 'All Types', (t) => t);
        populateSelect(elements.filterReadStatus, readStatuses, null, null, 'All Statuses', (s) => s);
    }

    function populateSelect(selectEl, items, valueKey, labelKey, defaultLabel, transformFn = null) {
        selectEl.innerHTML = `<option value="">${defaultLabel}</option>`;
        items.forEach(item => {
            const option = document.createElement('option');
            option.value = valueKey ? item[valueKey] : (transformFn ? transformFn(item) : item);
            option.textContent = labelKey ? item[labelKey] : (transformFn ? transformFn(item) : item);
            selectEl.appendChild(option);
        });
    }

    async function fetchNotifications() {
        showState(STATE.LOADING);

        try {
            const result = await AuditService.getNotifications(currentFilters);
            allNotifications = result.data;
            applyFilters();
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
            showState(STATE.ERROR, error.message);
        }
    }

    function applyFilters() {
        filteredNotifications = [...allNotifications];

        if (currentFilters.type) {
            filteredNotifications = filteredNotifications.filter(n => n.type === currentFilters.type);
        }

        if (currentFilters.read !== '') {
            if (currentFilters.read === 'Read') {
                filteredNotifications = filteredNotifications.filter(n => notificationReadStatus.readIds.has(n.id));
            } else if (currentFilters.read === 'Unread') {
                filteredNotifications = filteredNotifications.filter(n => !notificationReadStatus.readIds.has(n.id));
            }
        }

        if (currentFilters.client) {
            filteredNotifications = filteredNotifications.filter(n => n.client === currentFilters.client);
        }

        if (filteredNotifications.length === 0) {
            if (currentFilters.type || currentFilters.read !== '' || currentFilters.client) {
                showState(STATE.EMPTY_FILTERED);
            } else {
                showState(STATE.EMPTY);
            }
            return;
        }

        renderTable();
        showState(STATE.DATA);
    }

    function renderTable() {
        let html = '';

        filteredNotifications.forEach(notification => {
            const readClass = notification.read ? 'read' : 'unread';
            const readStatusText = notification.read ? 'Read' : 'Unread';
            const readBadgeClass = notification.read ? 'bg-success' : 'bg-warning text-dark';

            html += `
                <tr data-notification-id="${notification.id}">
                    <td>${escapeHtml(notification.title)}</td>
                    <td>${escapeHtml(notification.type)}</td>
                    <td>${escapeHtml(notification.client)}</td>
                    <td>${formatDate(notification.date)}</td>
                    <td>
                        <span class="badge bg-${readBadgeClass} read-status-badge small">${readStatusText}</span>
                    </td>
                    <td class="text-end">
                        ${!notification.read ? `
                            <button type="button" class="btn btn-sm btn-outline-primary btn-mark-read" data-notification-id="${notification.id}" aria-label="Mark as Read">
                                <i class="bi bi-check"></i> Mark as Read
                            </button>
                        ` : ''}
                    </td>
                </tr>
            `;
        });

        elements.tableBody.innerHTML = html;
        attachMarkReadHandlers();
    }

    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function attachMarkReadHandlers() {
        elements.tableBody.querySelectorAll('.btn-mark-read').forEach(btn => {
            btn.addEventListener('click', () => {
                const notificationId = parseInt(btn.dataset.notificationId, 10);
                showMarkReadConfirm(notificationId);
            });
        });
    }

    function showMarkReadConfirm(notificationId) {
        currentMarkReadId = notificationId;
        elements.markReadConfirmModal.show();
    }

    function applyMarkRead() {
        AuditService.markNotificationAsRead(currentMarkReadId).then(() => {
            // Update local tracking
            notificationReadStatus.readIds.add(currentMarkReadId);
            // Refresh the table
            fetchNotifications();
            elements.markReadConfirmModal.hide();
        });
    }

    function bindEvents() {
        elements.filterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            currentFilters = {
                type: elements.filterType.value,
                read: elements.filterReadStatus.value,
                client: elements.filterClient.value
            };
            fetchNotifications();
        });

        elements.btnClearFilters.addEventListener('click', () => {
            elements.filterType.value = '';
            elements.filterReadStatus.value = 'All Statuses';
            elements.filterClient.value = '';
            currentFilters = { type: '', read: '', client: '' };
            fetchNotifications();
        });

        elements.btnClearFiltersEmpty.addEventListener('click', () => {
            elements.filterType.value = '';
            elements.filterReadStatus.value = 'All Statuses';
            elements.filterClient.value = '';
            currentFilters = { type: '', read: '', client: '' };
            fetchNotifications();
        });

        elements.btnRetry.addEventListener('click', () => {
            fetchNotifications();
        });

        // Mark as Read confirmation
        elements.confirmMarkReadBtn.addEventListener('click', () => {
            applyMarkRead();
        });

        // Hide modal on cancel
        document.getElementById('mark-read-confirm-modal').addEventListener('hidden.bs.modal', () => {
            currentMarkReadId = null;
        });
    }

    async function init() {
        initElements();
        bindEvents();
        await loadFilterOptions();
        await fetchNotifications();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    return { init };
})();