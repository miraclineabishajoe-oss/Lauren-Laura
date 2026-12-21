const SalaryAssignmentPage = (function () {
    const STATE = {
        LOADING: 'loading',
        ERROR: 'error',
        EMPTY: 'empty',
        DATA: 'data'
    };

    let currentAssignments = [];
    let clients = [];
    let structures = [];
    let employees = [];
    let statuses = [];
    let assignmentModal = null;
    let editingAssignmentId = null;

    const elements = {
        filterClient: null,
        filterStructure: null,
        filterStatus: null,
        btnClearFilters: null,
        btnAddAssignment: null,
        btnRetry: null,
        loadingState: null,
        errorState: null,
        errorMessage: null,
        emptyState: null,
        tableContainer: null,
        tableBody: null,
        recordCount: null,
        feedbackAlert: null,
        feedbackMessage: null,
        btnCloseFeedback: null,
        modalEl: null,
        modalLabel: null,
        form: null,
        formErrorAlert: null,
        historyInfoNote: null,
        historicalEditNote: null,
        assignmentIdInput: null,
        fieldEmployee: null,
        fieldClient: null,
        fieldStructure: null,
        fieldStatus: null,
        fieldEffectiveFrom: null,
        fieldEffectiveTo: null,
        errorEffectiveFrom: null,
        errorEffectiveTo: null,
        btnSaveAssignment: null
    };

    function initElements() {
        elements.filterClient = document.getElementById('filter-client');
        elements.filterStructure = document.getElementById('filter-structure');
        elements.filterStatus = document.getElementById('filter-status');
        elements.btnClearFilters = document.getElementById('btn-clear-filters');
        elements.btnAddAssignment = document.getElementById('btn-add-assignment');
        elements.btnRetry = document.getElementById('btn-retry');
        elements.loadingState = document.getElementById('loading-state');
        elements.errorState = document.getElementById('error-state');
        elements.errorMessage = document.getElementById('error-message');
        elements.emptyState = document.getElementById('empty-state');
        elements.tableContainer = document.getElementById('table-container');
        elements.tableBody = document.getElementById('assignments-body');
        elements.recordCount = document.getElementById('record-count');
        elements.feedbackAlert = document.getElementById('feedback-alert');
        elements.feedbackMessage = document.getElementById('feedback-message');
        elements.btnCloseFeedback = document.getElementById('btn-close-feedback');

        elements.modalEl = document.getElementById('assignment-modal');
        elements.modalLabel = document.getElementById('assignment-modal-label');
        elements.form = document.getElementById('assignment-form');
        elements.formErrorAlert = document.getElementById('form-error-alert');
        elements.historyInfoNote = document.getElementById('history-info-note');
        elements.historicalEditNote = document.getElementById('historical-edit-note');
        elements.assignmentIdInput = document.getElementById('assignment-id');
        elements.fieldEmployee = document.getElementById('field-employee');
        elements.fieldClient = document.getElementById('field-client');
        elements.fieldStructure = document.getElementById('field-structure');
        elements.fieldStatus = document.getElementById('field-status');
        elements.fieldEffectiveFrom = document.getElementById('field-effective-from');
        elements.fieldEffectiveTo = document.getElementById('field-effective-to');
        elements.errorEffectiveFrom = document.getElementById('error-effective-from');
        elements.errorEffectiveTo = document.getElementById('error-effective-to');
        elements.btnSaveAssignment = document.getElementById('btn-save-assignment');

        if (window.bootstrap && window.bootstrap.Modal) {
            assignmentModal = new window.bootstrap.Modal(elements.modalEl);
        }
    }

    function showState(state, message = '') {
        elements.loadingState.classList.add('d-none');
        elements.errorState.classList.add('d-none');
        elements.emptyState.classList.add('d-none');
        elements.tableContainer.classList.add('d-none');

        switch (state) {
            case STATE.LOADING:
                elements.loadingState.classList.remove('d-none');
                break;
            case STATE.ERROR:
                elements.errorMessage.textContent = message || 'An error occurred while loading salary assignments.';
                elements.errorState.classList.remove('d-none');
                break;
            case STATE.EMPTY:
                elements.emptyState.classList.remove('d-none');
                break;
            case STATE.DATA:
                elements.tableContainer.classList.remove('d-none');
                break;
        }
    }

    function showFeedback(type, message) {
        elements.feedbackAlert.className = `alert alert-${type} alert-dismissible fade show`;
        elements.feedbackMessage.textContent = message;
    }

    function hideFeedback() {
        elements.feedbackAlert.classList.add('d-none');
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text == null ? '' : String(text);
        return div.innerHTML;
    }

    function formatDisplayDate(isoDate) {
        if (!isoDate) {
            return '—';
        }
        const parts = isoDate.split('-');
        if (parts.length !== 3) {
            return isoDate;
        }
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }

    function populateSelect(selectEl, items, valueKey, labelKey, defaultLabel, formatter = null) {
        selectEl.innerHTML = `<option value="">${escapeHtml(defaultLabel)}</option>`;
        items.forEach(item => {
            const option = document.createElement('option');
            option.value = valueKey ? item[valueKey] : item;
            option.textContent = formatter ? formatter(item) : (labelKey ? item[labelKey] : item);
            selectEl.appendChild(option);
        });
    }

    async function loadOptions() {
        const [clientList, structureRes, employeeList, statusList] = await Promise.all([
            PayrollService.getClients(),
            PayrollService.getSalaryStructures(),
            PayrollService.getAssignmentEmployees(),
            PayrollService.getAssignmentStatuses()
        ]);

        clients = clientList;
        structures = structureRes.data;
        employees = employeeList;
        statuses = statusList;

        populateSelect(elements.filterClient, clients, 'id', 'name', 'All Clients');
        populateSelect(elements.filterStructure, structures, 'id', 'name', 'All Salary Structures');
        populateSelect(elements.filterStatus, statuses, null, null, 'All Statuses');

        populateSelect(
            elements.fieldEmployee,
            employees,
            'id',
            'name',
            'Select Employee',
            emp => `${emp.name} (${emp.employeeId})`
        );
        populateSelect(elements.fieldClient, clients, 'id', 'name', 'Select Client');
        populateSelect(elements.fieldStructure, structures, 'id', 'name', 'Select Salary Structure');
        populateSelect(elements.fieldStatus, statuses, null, null, 'Select Status');
    }

    function getActiveFilters() {
        return {
            clientId: elements.filterClient.value,
            structureId: elements.filterStructure.value,
            status: elements.filterStatus.value
        };
    }

    async function loadAssignments() {
        showState(STATE.LOADING);

        try {
            const result = await PayrollService.getSalaryAssignments(getActiveFilters());
            currentAssignments = result.data;
            renderTable(currentAssignments);
        } catch (error) {
            console.error('Failed to load salary assignments:', error);
            showState(STATE.ERROR, error.message);
        }
    }

    function renderTable(assignments) {
        if (!assignments || assignments.length === 0) {
            elements.recordCount.textContent = 'Showing 0 records';
            showState(STATE.EMPTY);
            return;
        }

        showState(STATE.DATA);

        elements.tableBody.innerHTML = assignments.map(item => {
            const badgeColor = PayrollService.getStatusColor(item.status);
            const isHistorical = item.status === 'Historical';
            return `
                <tr data-assignment-id="${item.id}">
                    <td>
                        <div class="fw-medium">${escapeHtml(item.employeeName)}</div>
                        <small class="text-muted">${escapeHtml(item.employeeId)}</small>
                    </td>
                    <td>${escapeHtml(item.clientName)}</td>
                    <td>${escapeHtml(item.structureName)}</td>
                    <td>${escapeHtml(formatDisplayDate(item.effectiveFrom))}</td>
                    <td>${escapeHtml(formatDisplayDate(item.effectiveTo))}</td>
                    <td>
                        <span class="badge bg-${escapeHtml(badgeColor)}">${escapeHtml(item.status)}</span>
                    </td>
                    <td class="text-end">
                        <button type="button" class="btn btn-sm btn-outline-primary btn-edit-assignment" data-assignment-id="${item.id}" aria-label="${isHistorical ? 'View' : 'Edit'} assignment for ${escapeHtml(item.employeeName)}">
                            <i class="bi ${isHistorical ? 'bi-eye' : 'bi-pencil'}"></i> ${isHistorical ? 'View / Edit' : 'Edit'}
                        </button>
                    </td>
                </tr>
            `;
        }).join('');

        elements.recordCount.textContent = `Showing ${assignments.length} ${assignments.length === 1 ? 'record' : 'records'}`;

        elements.tableBody.querySelectorAll('.btn-edit-assignment').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.assignmentId, 10);
                const assignment = currentAssignments.find(a => a.id === id);
                if (assignment) {
                    openEditModal(assignment);
                }
            });
        });
    }

    function clearFormValidation() {
        elements.formErrorAlert.classList.add('d-none');
        elements.formErrorAlert.textContent = '';

        [
            elements.fieldEmployee,
            elements.fieldClient,
            elements.fieldStructure,
            elements.fieldStatus,
            elements.fieldEffectiveFrom,
            elements.fieldEffectiveTo
        ].forEach(field => field.classList.remove('is-invalid'));

        elements.errorEffectiveFrom.textContent = 'Please enter a valid Effective From date.';
        elements.errorEffectiveTo.textContent = 'Effective To cannot be earlier than Effective From.';
    }

    function setFieldsLockedForHistory(locked) {
        elements.fieldClient.disabled = locked;
        elements.fieldStructure.disabled = locked;
    }

    function openAddModal() {
        editingAssignmentId = null;
        elements.assignmentIdInput.value = '';
        elements.modalLabel.textContent = 'Add Salary Assignment';
        elements.form.reset();
        elements.fieldStatus.value = 'Active';
        clearFormValidation();
        elements.fieldEmployee.disabled = false;
        setFieldsLockedForHistory(false);
        elements.historyInfoNote.classList.remove('d-none');
        elements.historicalEditNote.classList.add('d-none');
        if (assignmentModal) {
            assignmentModal.show();
        }
    }

    function openEditModal(assignment) {
        editingAssignmentId = assignment.id;
        elements.assignmentIdInput.value = assignment.id;
        elements.modalLabel.textContent = assignment.status === 'Historical'
            ? 'Historical Salary Assignment'
            : 'Edit Salary Assignment';

        clearFormValidation();

        elements.fieldEmployee.value = String(assignment.employeeDbId);
        elements.fieldClient.value = String(assignment.clientId);
        elements.fieldStructure.value = String(assignment.structureId);
        elements.fieldStatus.value = assignment.status;
        elements.fieldEffectiveFrom.value = assignment.effectiveFrom || '';
        elements.fieldEffectiveTo.value = assignment.effectiveTo || '';

        const isHistorical = assignment.status === 'Historical';
        // Always lock the employee when editing so an assignment cannot be reassigned to another employee
        elements.fieldEmployee.disabled = true;
        setFieldsLockedForHistory(isHistorical);
        elements.historyInfoNote.classList.add('d-none');
        elements.historicalEditNote.classList.toggle('d-none', !isHistorical);

        if (assignmentModal) {
            assignmentModal.show();
        }
    }

    function validateForm() {
        clearFormValidation();
        let isValid = true;

        if (!elements.fieldEmployee.value) {
            elements.fieldEmployee.classList.add('is-invalid');
            isValid = false;
        }
        if (!elements.fieldClient.value) {
            elements.fieldClient.classList.add('is-invalid');
            isValid = false;
        }
        if (!elements.fieldStructure.value) {
            elements.fieldStructure.classList.add('is-invalid');
            isValid = false;
        }
        if (!elements.fieldStatus.value) {
            elements.fieldStatus.classList.add('is-invalid');
            isValid = false;
        }

        const fromVal = elements.fieldEffectiveFrom.value;
        const toVal = elements.fieldEffectiveTo.value;

        if (!fromVal) {
            elements.fieldEffectiveFrom.classList.add('is-invalid');
            isValid = false;
        }

        if (fromVal && toVal && toVal < fromVal) {
            elements.errorEffectiveTo.textContent = 'Effective To cannot be earlier than Effective From.';
            elements.fieldEffectiveTo.classList.add('is-invalid');
            isValid = false;
        }

        return isValid;
    }

    async function handleFormSubmit(event) {
        event.preventDefault();

        if (!validateForm()) {
            return;
        }

        const payload = {
            employeeDbId: elements.fieldEmployee.value,
            clientId: elements.fieldClient.value,
            structureId: elements.fieldStructure.value,
            status: elements.fieldStatus.value,
            effectiveFrom: elements.fieldEffectiveFrom.value,
            effectiveTo: elements.fieldEffectiveTo.value
        };

        elements.btnSaveAssignment.disabled = true;

        try {
            if (editingAssignmentId) {
                await PayrollService.updateSalaryAssignment(editingAssignmentId, payload);
                showFeedback('success', 'Salary assignment updated successfully (in-memory sample data).');
            } else {
                const result = await PayrollService.addSalaryAssignment(payload);
                if (result.closedPrevious) {
                    showFeedback(
                        'success',
                        `New salary assignment added. Previous assignment preserved as Historical (ended ${formatDisplayDate(result.closedPrevious.effectiveTo)}).`
                    );
                } else {
                    showFeedback('success', 'New salary assignment added successfully (in-memory sample data).');
                }
            }

            if (assignmentModal) {
                assignmentModal.hide();
            }

            await loadAssignments();
        } catch (error) {
            elements.formErrorAlert.textContent = error.message || 'Unable to save salary assignment.';
            elements.formErrorAlert.classList.remove('d-none');
        } finally {
            elements.btnSaveAssignment.disabled = false;
        }
    }

    function bindEvents() {
        elements.filterClient.addEventListener('change', loadAssignments);
        elements.filterStructure.addEventListener('change', loadAssignments);
        elements.filterStatus.addEventListener('change', loadAssignments);

        elements.btnClearFilters.addEventListener('click', () => {
            elements.filterClient.value = '';
            elements.filterStructure.value = '';
            elements.filterStatus.value = '';
            loadAssignments();
        });

        elements.btnAddAssignment.addEventListener('click', openAddModal);
        elements.btnRetry.addEventListener('click', loadAssignments);
        elements.btnCloseFeedback.addEventListener('click', hideFeedback);
        elements.form.addEventListener('submit', handleFormSubmit);

        [
            elements.fieldEmployee,
            elements.fieldClient,
            elements.fieldStructure,
            elements.fieldStatus,
            elements.fieldEffectiveFrom,
            elements.fieldEffectiveTo
        ].forEach(field => {
            field.addEventListener('input', () => field.classList.remove('is-invalid'));
            field.addEventListener('change', () => field.classList.remove('is-invalid'));
        });
    }

    async function init() {
        initElements();
        bindEvents();
        showState(STATE.LOADING);

        try {
            await loadOptions();
            await loadAssignments();
        } catch (error) {
            console.error('Failed to initialize salary assignment page:', error);
            showState(STATE.ERROR, error.message);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    return { init };
})();
