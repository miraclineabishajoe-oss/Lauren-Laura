const SalaryStructureFormPage = (function () {
    const MODE = {
        ADD: 'add',
        EDIT: 'edit',
        VIEW: 'view'
    };

    let currentMode = MODE.ADD;
    let currentStructureId = null;
    let componentIndex = 0;

    const elements = {
        loadingState: null,
        errorState: null,
        errorMessage: null,
        structureForm: null,
        breadcrumbAction: null,
        pageTitle: null,
        structureName: null,
        structureClient: null,
        structureEffectiveDate: null,
        structureStatus: null,
        componentsContainer: null,
        noComponents: null,
        btnAddComponent: null,
        btnSave: null,
        summaryTotalComponents: null,
        summaryEarningsCount: null,
        summaryDeductionsCount: null,
        componentRowTemplate: null
    };

    function initElements() {
        elements.loadingState = document.getElementById('loading-state');
        elements.errorState = document.getElementById('error-state');
        elements.errorMessage = document.getElementById('error-message');
        elements.structureForm = document.getElementById('structure-form');
        elements.breadcrumbAction = document.getElementById('breadcrumb-action');
        elements.pageTitle = document.getElementById('page-title');
        elements.structureName = document.getElementById('structure-name');
        elements.structureClient = document.getElementById('structure-client');
        elements.structureEffectiveDate = document.getElementById('structure-effective-date');
        elements.structureStatus = document.getElementById('structure-status');
        elements.componentsContainer = document.getElementById('components-container');
        elements.noComponents = document.getElementById('no-components');
        elements.btnAddComponent = document.getElementById('btn-add-component');
        elements.btnSave = document.getElementById('btn-save');
        elements.summaryTotalComponents = document.getElementById('summary-total-components');
        elements.summaryEarningsCount = document.getElementById('summary-earnings-count');
        elements.summaryDeductionsCount = document.getElementById('summary-deductions-count');
        elements.componentRowTemplate = document.getElementById('component-row-template');
    }

    function showState(state) {
        elements.loadingState.classList.add('d-none');
        elements.errorState.classList.add('d-none');
        elements.structureForm.classList.add('d-none');

        switch (state) {
            case 'loading':
                elements.loadingState.classList.remove('d-none');
                break;
            case 'error':
                elements.errorState.classList.remove('d-none');
                break;
            case 'form':
                elements.structureForm.classList.remove('d-none');
                break;
        }
    }

    function getUrlParams() {
        const params = new URLSearchParams(window.location.search);
        return {
            mode: params.get('mode') || MODE.ADD,
            id: params.get('id') ? parseInt(params.get('id'), 10) : null
        };
    }

    function setMode(mode, id = null) {
        currentMode = mode;
        currentStructureId = id;

        const modeLabels = {
            [MODE.ADD]: { title: 'Add Salary Structure', breadcrumb: 'Add Salary Structure', btnText: '<i class="bi bi-save me-1"></i> Save Structure' },
            [MODE.EDIT]: { title: 'Edit Salary Structure', breadcrumb: 'Edit Salary Structure', btnText: '<i class="bi bi-save me-1"></i> Update Structure' },
            [MODE.VIEW]: { title: 'View Salary Structure', breadcrumb: 'View Salary Structure', btnText: '<i class="bi bi-save me-1"></i> Save Structure' }
        };

        const labels = modeLabels[mode] || modeLabels[MODE.ADD];
        elements.pageTitle.textContent = labels.title;
        elements.breadcrumbAction.textContent = labels.breadcrumb;
        elements.btnSave.innerHTML = labels.btnText;

        const isViewMode = mode === MODE.VIEW;
        const isAddMode = mode === MODE.ADD;

        elements.structureName.readOnly = isViewMode;
        elements.structureClient.disabled = isViewMode;
        elements.structureEffectiveDate.readOnly = isViewMode;
        elements.structureStatus.disabled = isViewMode;
        elements.btnAddComponent.style.display = isViewMode ? 'none' : 'inline-flex';
        elements.btnSave.style.display = isViewMode ? 'none' : 'inline-flex';

        if (isViewMode) {
            elements.structureName.classList.add('bg-light');
            elements.structureEffectiveDate.classList.add('bg-light');
        }
    }

    async function loadClients() {
        try {
            const clients = await PayrollService.getClients();
            elements.structureClient.innerHTML = '<option value="">Select a client...</option>';
            clients.forEach(client => {
                const option = document.createElement('option');
                option.value = client.id;
                option.textContent = client.name;
                elements.structureClient.appendChild(option);
            });
        } catch (error) {
            console.error('Failed to load clients:', error);
        }
    }

    function createComponentRow(component = null) {
        const template = elements.componentRowTemplate.content.cloneNode(true);
        const row = template.querySelector('.component-row');
        const index = componentIndex++;
        row.dataset.componentIndex = index;

        const nameInput = row.querySelector('.component-name');
        const typeSelect = row.querySelector('.component-type');
        const amountInput = row.querySelector('.component-amount');
        const removeBtn = row.querySelector('.btn-remove-component');

        if (component) {
            nameInput.value = component.name;
            typeSelect.value = component.type;
            amountInput.value = component.amount.toFixed(2);
        }

        if (currentMode === MODE.VIEW) {
            nameInput.readOnly = true;
            typeSelect.disabled = true;
            amountInput.readOnly = true;
            removeBtn.style.display = 'none';
            nameInput.classList.add('bg-light');
            amountInput.classList.add('bg-light');
        }

        removeBtn.addEventListener('click', () => {
            row.remove();
            updateSummary();
            toggleNoComponentsMessage();
        });

        [nameInput, typeSelect, amountInput].forEach(input => {
            input.addEventListener('input', updateSummary);
            input.addEventListener('change', updateSummary);
        });

        elements.componentsContainer.appendChild(row);
        updateSummary();
        toggleNoComponentsMessage();
        return row;
    }

    function toggleNoComponentsMessage() {
        const hasComponents = elements.componentsContainer.children.length > 0;
        elements.noComponents.classList.toggle('d-none', hasComponents);
    }

    function updateSummary() {
        const rows = elements.componentsContainer.querySelectorAll('.component-row');
        let earningsCount = 0;
        let deductionsCount = 0;

        rows.forEach(row => {
            const type = row.querySelector('.component-type').value;
            if (type === 'Earning') earningsCount++;
            else if (type === 'Deduction') deductionsCount++;
        });

        elements.summaryTotalComponents.textContent = rows.length;
        elements.summaryEarningsCount.textContent = earningsCount;
        elements.summaryDeductionsCount.textContent = deductionsCount;
    }

    function getFormData() {
        const components = [];
        const rows = elements.componentsContainer.querySelectorAll('.component-row');

        rows.forEach(row => {
            const name = row.querySelector('.component-name').value.trim();
            const type = row.querySelector('.component-type').value;
            const amount = parseFloat(row.querySelector('.component-amount').value);

            if (name && type && !isNaN(amount)) {
                components.push({ name, type, amount });
            }
        });

        return {
            name: elements.structureName.value.trim(),
            clientId: elements.structureClient.value,
            effectiveDate: elements.structureEffectiveDate.value,
            status: elements.structureStatus.value,
            components: components
        };
    }

    function validateForm() {
        let isValid = true;

        const requiredFields = [
            { el: elements.structureName, msg: 'Please enter a structure name.' },
            { el: elements.structureClient, msg: 'Please select a client.' },
            { el: elements.structureEffectiveDate, msg: 'Please select an effective date.' },
            { el: elements.structureStatus, msg: 'Please select a status.' }
        ];

        requiredFields.forEach(field => {
            if (!field.el.value.trim()) {
                field.el.classList.add('is-invalid');
                isValid = false;
            } else {
                field.el.classList.remove('is-invalid');
            }
        });

        const rows = elements.componentsContainer.querySelectorAll('.component-row');
        if (rows.length === 0) {
            alert('Please add at least one salary component.');
            return false;
        }

        rows.forEach(row => {
            const nameInput = row.querySelector('.component-name');
            const typeSelect = row.querySelector('.component-type');
            const amountInput = row.querySelector('.component-amount');

            let rowValid = true;
            if (!nameInput.value.trim()) {
                nameInput.classList.add('is-invalid');
                rowValid = false;
            } else {
                nameInput.classList.remove('is-invalid');
            }
            if (!typeSelect.value) {
                typeSelect.classList.add('is-invalid');
                rowValid = false;
            } else {
                typeSelect.classList.remove('is-invalid');
            }
            if (!amountInput.value || isNaN(parseFloat(amountInput.value))) {
                amountInput.classList.add('is-invalid');
                rowValid = false;
            } else {
                amountInput.classList.remove('is-invalid');
            }
            if (!rowValid) isValid = false;
        });

        return isValid;
    }

    async function loadStructure() {
        if (!currentStructureId) return;

        try {
            const structure = await PayrollService.getSalaryStructureById(currentStructureId);
            
            elements.structureName.value = structure.name;
            elements.structureClient.value = structure.clientId;
            elements.structureEffectiveDate.value = structure.effectiveDate;
            elements.structureStatus.value = structure.status;

            elements.componentsContainer.innerHTML = '';
            componentIndex = 0;
            structure.components.forEach(comp => createComponentRow(comp));
        } catch (error) {
            console.error('Failed to load structure:', error);
            showState('error');
            elements.errorMessage.textContent = error.message || 'Failed to load salary structure.';
        }
    }

    async function handleSave() {
        if (!validateForm()) {
            const firstInvalid = elements.structureForm.querySelector('.is-invalid');
            if (firstInvalid) {
                firstInvalid.focus();
                firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }

        const formData = getFormData();
        elements.btnSave.disabled = true;
        elements.btnSave.innerHTML = '<span class="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span> Saving...';

        try {
            if (currentMode === MODE.ADD) {
                await PayrollService.createSalaryStructure(formData);
            } else if (currentMode === MODE.EDIT) {
                await PayrollService.updateSalaryStructure(currentStructureId, formData);
            }
            
            window.location.href = 'salary-structure.html';
        } catch (error) {
            console.error('Failed to save structure:', error);
            alert('Failed to save salary structure: ' + error.message);
            elements.btnSave.disabled = false;
            elements.btnSave.innerHTML = currentMode === MODE.ADD ? '<i class="bi bi-save me-1"></i> Save Structure' : '<i class="bi bi-save me-1"></i> Update Structure';
        }
    }

    function bindEvents() {
        elements.btnAddComponent.addEventListener('click', () => createComponentRow());

        elements.structureForm.addEventListener('submit', (e) => {
            e.preventDefault();
            handleSave();
        });

        elements.structureForm.addEventListener('input', (e) => {
            if (e.target.classList.contains('is-invalid')) {
                e.target.classList.remove('is-invalid');
            }
        });
    }

    async function init() {
        initElements();
        bindEvents();

        const { mode, id } = getUrlParams();
        setMode(mode, id);

        await loadClients();

        if (mode === MODE.EDIT || mode === MODE.VIEW) {
            showState('loading');
            await loadStructure();
        }

        showState('form');
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    return { init };
})();