const EvidenceReviewPage = (function () {
    const STATE = {
        LOADING: 'loading',
        ERROR: 'error',
        EMPTY: 'empty',
        DATA: 'data'
    };

    let selectedRecordId = null;
    let detailsModal = null;
    let approveModal = null;
    let sendBackModal = null;

    const elements = {
        filterClient: null,
        filterStatus: null,
        filterPeriod: null,
        btnClearFilters: null,
        btnRetry: null,
        feedbackAlert: null,
        feedbackMessage: null,
        btnCloseFeedback: null,
        loadingState: null,
        errorState: null,
        errorMessage: null,
        emptyState: null,
        tableContainer: null,
        tableBody: null,
        recordCount: null,
        detailsModalEl: null,
        modalLoadingState: null,
        modalErrorState: null,
        modalDetailsContent: null,
        detailObligation: null,
        detailClient: null,
        detailEstablishment: null,
        detailPeriod: null,
        detailEvidenceCount: null,
        detailReviewStatus: null,
        detailCommentBox: null,
        detailReviewComment: null,
        detailEvidenceBody: null,
        detailTimeline: null,
        btnOpenApprove: null,
        btnOpenSendBack: null,
        approveModalEl: null,
        btnConfirmApprove: null,
        sendBackModalEl: null,
        sendBackComment: null,
        sendBackCommentError: null,
        btnConfirmSendBack: null
    };

    function initElements() {
        elements.filterClient = document.getElementById('filter-client');
        elements.filterStatus = document.getElementById('filter-status');
        elements.filterPeriod = document.getElementById('filter-period');
        elements.btnClearFilters = document.getElementById('btn-clear-filters');
        elements.btnRetry = document.getElementById('btn-retry');
        elements.feedbackAlert = document.getElementById('feedback-alert');
        elements.feedbackMessage = document.getElementById('feedback-message');
        elements.btnCloseFeedback = document.getElementById('btn-close-feedback');
        elements.loadingState = document.getElementById('loading-state');
        elements.errorState = document.getElementById('error-state');
        elements.errorMessage = document.getElementById('error-message');
        elements.emptyState = document.getElementById('empty-state');
        elements.tableContainer = document.getElementById('table-container');
        elements.tableBody = document.getElementById('evidence-review-body');
        elements.recordCount = document.getElementById('record-count');

        elements.detailsModalEl = document.getElementById('details-modal');
        elements.modalLoadingState = document.getElementById('modal-loading-state');
        elements.modalErrorState = document.getElementById('modal-error-state');
        elements.modalDetailsContent = document.getElementById('modal-details-content');

        elements.detailObligation = document.getElementById('detail-obligation');
        elements.detailClient = document.getElementById('detail-client');
        elements.detailEstablishment = document.getElementById('detail-establishment');
        elements.detailPeriod = document.getElementById('detail-period');
        elements.detailEvidenceCount = document.getElementById('detail-evidence-count');
        elements.detailReviewStatus = document.getElementById('detail-review-status');
        elements.detailCommentBox = document.getElementById('detail-comment-box');
        elements.detailReviewComment = document.getElementById('detail-review-comment');
        elements.detailEvidenceBody = document.getElementById('detail-evidence-body');
        elements.detailTimeline = document.getElementById('detail-timeline');

        elements.btnOpenApprove = document.getElementById('btn-open-approve');
        elements.btnOpenSendBack = document.getElementById('btn-open-send-back');
        elements.approveModalEl = document.getElementById('approve-modal');
        elements.btnConfirmApprove = document.getElementById('btn-confirm-approve');
        elements.sendBackModalEl = document.getElementById('send-back-modal');
        elements.sendBackComment = document.getElementById('send-back-comment');
        elements.sendBackCommentError = document.getElementById('send-back-comment-error');
        elements.btnConfirmSendBack = document.getElementById('btn-confirm-send-back');

        if (window.bootstrap && window.bootstrap.Modal) {
            detailsModal = new window.bootstrap.Modal(elements.detailsModalEl);
            approveModal = new window.bootstrap.Modal(elements.approveModalEl);
            sendBackModal = new window.bootstrap.Modal(elements.sendBackModalEl);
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
                elements.errorMessage.textContent = message || 'An error occurred while loading compliance records.';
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

    function getStatusBadgeClass(status) {
        const map = {
            'Approved': 'success',
            'Reviewed': 'primary',
            'Validated': 'info',
            'Submitted': 'secondary',
            'Correction Required': 'warning',
            'Sent Back': 'warning',
            'Completed': 'success',
            'Pending': 'secondary',
            'Not Required': 'light text-dark border'
        };
        return map[status] || 'secondary';
    }

    function getTimelineIcon(state) {
        if (state === 'Completed') {
            return 'bi-check-circle-fill text-success';
        }
        if (state === 'Correction Required') {
            return 'bi-exclamation-circle-fill text-warning';
        }
        if (state === 'Not Required') {
            return 'bi-dash-circle text-muted';
        }
        return 'bi-circle text-secondary';
    }

    function populateSelect(selectEl, items, defaultLabel, keepValue = false) {
        const previousValue = keepValue ? selectEl.value : '';
        selectEl.innerHTML = `<option value="">${escapeHtml(defaultLabel)}</option>`;
        items.forEach(item => {
            const option = document.createElement('option');
            option.value = item;
            option.textContent = item;
            selectEl.appendChild(option);
        });
        if (keepValue && items.includes(previousValue)) {
            selectEl.value = previousValue;
        }
    }

    async function loadFilterOptions(keepValues = false) {
        const options = await ComplianceService.getEvidenceReviewFilterOptions();
        populateSelect(elements.filterClient, options.clients, 'All Clients', keepValues);
        populateSelect(elements.filterStatus, options.statuses, 'All Statuses', keepValues);
        populateSelect(elements.filterPeriod, options.periods, 'All Periods', keepValues);
    }

    function getActiveFilters() {
        return {
            clientName: elements.filterClient.value,
            reviewStatus: elements.filterStatus.value,
            period: elements.filterPeriod.value
        };
    }

    async function loadRecords() {
        showState(STATE.LOADING);

        try {
            const result = await ComplianceService.getEvidenceReviewRecords(getActiveFilters());
            renderTable(result.data);
        } catch (error) {
            showState(STATE.ERROR, error.message);
        }
    }

    function renderTable(records) {
        if (!records || records.length === 0) {
            elements.recordCount.textContent = 'Showing 0 records';
            showState(STATE.EMPTY);
            return;
        }

        showState(STATE.DATA);

        elements.tableBody.innerHTML = records.map(record => {
            const badgeClass = getStatusBadgeClass(record.reviewStatus);
            return `
                <tr data-record-id="${record.id}">
                    <td class="fw-medium">${escapeHtml(record.obligation)}</td>
                    <td>${escapeHtml(record.clientName)}</td>
                    <td>${escapeHtml(record.establishmentName)}</td>
                    <td>${escapeHtml(record.period)}</td>
                    <td class="text-center">${escapeHtml(record.evidenceCount)}</td>
                    <td><span class="badge bg-${escapeHtml(badgeClass)}">${escapeHtml(record.reviewStatus)}</span></td>
                    <td class="text-end">
                        <button type="button" class="btn btn-sm btn-outline-primary btn-view-record" data-record-id="${record.id}" aria-label="View details for ${escapeHtml(record.obligation)}">
                            <i class="bi bi-eye"></i> View
                        </button>
                    </td>
                </tr>
            `;
        }).join('');

        elements.recordCount.textContent = `Showing ${records.length} ${records.length === 1 ? 'record' : 'records'}`;

        elements.tableBody.querySelectorAll('.btn-view-record').forEach(btn => {
            btn.addEventListener('click', () => {
                openDetailsModal(parseInt(btn.dataset.recordId, 10));
            });
        });
    }

    function showModalState(state, message = '') {
        elements.modalLoadingState.classList.add('d-none');
        elements.modalErrorState.classList.add('d-none');
        elements.modalDetailsContent.classList.add('d-none');

        if (state === STATE.LOADING) {
            elements.modalLoadingState.classList.remove('d-none');
        } else if (state === STATE.ERROR) {
            elements.modalErrorState.textContent = message || 'Unable to load compliance record details.';
            elements.modalErrorState.classList.remove('d-none');
        } else if (state === STATE.DATA) {
            elements.modalDetailsContent.classList.remove('d-none');
        }
    }

    function renderRecordDetails(record) {
        const badgeClass = getStatusBadgeClass(record.reviewStatus);

        elements.detailObligation.textContent = record.obligation || '—';
        elements.detailClient.textContent = record.clientName || '—';
        elements.detailEstablishment.textContent = record.establishmentName || '—';
        elements.detailPeriod.textContent = record.period || '—';
        elements.detailEvidenceCount.textContent = record.evidenceCount != null ? record.evidenceCount : '0';
        elements.detailReviewStatus.innerHTML = `<span class="badge bg-${escapeHtml(badgeClass)}">${escapeHtml(record.reviewStatus)}</span>`;

        if (record.reviewComment) {
            elements.detailReviewComment.textContent = record.reviewComment;
            elements.detailCommentBox.classList.remove('d-none');
        } else {
            elements.detailReviewComment.textContent = '';
            elements.detailCommentBox.classList.add('d-none');
        }

        const evidenceList = Array.isArray(record.evidenceList) ? record.evidenceList : [];
        if (evidenceList.length === 0) {
            elements.detailEvidenceBody.innerHTML = `
                <tr>
                    <td colspan="4" class="text-center text-muted py-3">No sample evidence records available.</td>
                </tr>
            `;
        } else {
            elements.detailEvidenceBody.innerHTML = evidenceList.map(ev => `
                <tr>
                    <td><i class="bi bi-file-earmark-text text-muted me-1"></i> ${escapeHtml(ev.fileName)}</td>
                    <td>${escapeHtml(ev.type)}</td>
                    <td>${escapeHtml(ev.uploadedBy)}</td>
                    <td>${escapeHtml(ev.uploadedOn)}</td>
                </tr>
            `).join('');
        }

        const timeline = Array.isArray(record.timeline) ? record.timeline : [];
        elements.detailTimeline.innerHTML = timeline.map((step, index) => {
            const stepBadgeClass = getStatusBadgeClass(step.state);
            const iconClass = getTimelineIcon(step.state);
            return `
                <div class="col-12 col-sm-6 col-lg">
                    <div class="border rounded p-3 h-100 text-center bg-light">
                        <div class="mb-2">
                            <i class="bi ${iconClass}" style="font-size: 1.4rem;"></i>
                        </div>
                        <div class="small text-muted">Stage ${index + 1}</div>
                        <div class="fw-medium mb-2">${escapeHtml(step.stage)}</div>
                        <span class="badge bg-${escapeHtml(stepBadgeClass)}">${escapeHtml(step.state)}</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    async function openDetailsModal(recordId) {
        selectedRecordId = recordId;
        elements.btnOpenApprove.disabled = true;
        elements.btnOpenSendBack.disabled = true;
        showModalState(STATE.LOADING);

        if (detailsModal) {
            detailsModal.show();
        }

        try {
            const record = await ComplianceService.getEvidenceReviewRecordById(recordId);
            renderRecordDetails(record);
            showModalState(STATE.DATA);
            elements.btnOpenApprove.disabled = false;
            elements.btnOpenSendBack.disabled = false;
        } catch (error) {
            showModalState(STATE.ERROR, error.message);
        }
    }

    function clearSendBackValidation() {
        elements.sendBackComment.classList.remove('is-invalid');
        elements.sendBackCommentError.textContent = 'A comment is required before sending back this record.';
    }

    async function handleConfirmApprove() {
        if (!selectedRecordId) return;

        elements.btnConfirmApprove.disabled = true;
        try {
            const updatedRecord = await ComplianceService.approveEvidenceReviewRecord(selectedRecordId);
            renderRecordDetails(updatedRecord);
            if (approveModal) {
                approveModal.hide();
            }
            await loadFilterOptions(true);
            await loadRecords();
            showFeedback('success', 'Compliance record status updated to Approved (in-memory sample data).');
        } catch (error) {
            if (approveModal) {
                approveModal.hide();
            }
            showFeedback('danger', error.message || 'Failed to approve compliance record.');
        } finally {
            elements.btnConfirmApprove.disabled = false;
        }
    }

    async function handleConfirmSendBack() {
        if (!selectedRecordId) return;

        const comment = elements.sendBackComment.value.trim();
        if (!comment) {
            elements.sendBackComment.classList.add('is-invalid');
            elements.sendBackComment.focus();
            return;
        }

        clearSendBackValidation();
        elements.btnConfirmSendBack.disabled = true;

        try {
            const updatedRecord = await ComplianceService.sendBackEvidenceReviewRecord(selectedRecordId, comment);
            renderRecordDetails(updatedRecord);
            elements.sendBackComment.value = '';
            if (sendBackModal) {
                sendBackModal.hide();
            }
            await loadFilterOptions(true);
            await loadRecords();
            showFeedback('warning', 'Compliance record sent back with your comment retained (in-memory sample data).');
        } catch (error) {
            elements.sendBackCommentError.textContent = error.message || 'Unable to send back record.';
            elements.sendBackComment.classList.add('is-invalid');
        } finally {
            elements.btnConfirmSendBack.disabled = false;
        }
    }

    function bindEvents() {
        elements.filterClient.addEventListener('change', loadRecords);
        elements.filterStatus.addEventListener('change', loadRecords);
        elements.filterPeriod.addEventListener('change', loadRecords);

        elements.btnClearFilters.addEventListener('click', () => {
            elements.filterClient.value = '';
            elements.filterStatus.value = '';
            elements.filterPeriod.value = '';
            loadRecords();
        });

        elements.btnRetry.addEventListener('click', loadRecords);
        elements.btnCloseFeedback.addEventListener('click', hideFeedback);

        elements.btnOpenApprove.addEventListener('click', () => {
            if (approveModal) {
                approveModal.show();
            }
        });

        elements.btnOpenSendBack.addEventListener('click', () => {
            clearSendBackValidation();
            elements.sendBackComment.value = '';
            if (sendBackModal) {
                sendBackModal.show();
            }
        });

        elements.btnConfirmApprove.addEventListener('click', handleConfirmApprove);
        elements.btnConfirmSendBack.addEventListener('click', handleConfirmSendBack);

        elements.sendBackComment.addEventListener('input', () => {
            if (elements.sendBackComment.value.trim()) {
                clearSendBackValidation();
            }
        });
    }

    async function init() {
        initElements();
        bindEvents();
        showState(STATE.LOADING);

        try {
            await loadFilterOptions(false);
            await loadRecords();
        } catch (error) {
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
