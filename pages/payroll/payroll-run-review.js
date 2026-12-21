const PayrollRunReviewPage = (function () {
    const STATE = {
        LOADING: 'loading',
        ERROR: 'error',
        NORMAL: 'normal'
    };

    let currentRunId = null;
    let currentRun = null;
    let approveModal = null;
    let sendBackModal = null;

    const elements = {
        loadingState: null,
        errorState: null,
        errorMessage: null,
        reviewContent: null,
        btnRetry: null,
        summaryPeriod: null,
        summaryClient: null,
        summaryEmployeeCount: null,
        summaryStatus: null,
        reviewCommentBox: null,
        reviewCommentText: null,
        emptyState: null,
        linesTableContainer: null,
        linesTableBody: null,
        actionFeedback: null,
        actionFeedbackMessage: null,
        btnCloseFeedback: null,
        btnOpenApprove: null,
        btnOpenSendBack: null,
        btnConfirmApprove: null,
        btnConfirmSendBack: null,
        sendBackComment: null,
        sendBackCommentError: null,
        approveModalEl: null,
        sendBackModalEl: null
    };

    function initElements() {
        elements.loadingState = document.getElementById('loading-state');
        elements.errorState = document.getElementById('error-state');
        elements.errorMessage = document.getElementById('error-message');
        elements.reviewContent = document.getElementById('review-content');
        elements.btnRetry = document.getElementById('btn-retry');
        elements.summaryPeriod = document.getElementById('summary-period');
        elements.summaryClient = document.getElementById('summary-client');
        elements.summaryEmployeeCount = document.getElementById('summary-employee-count');
        elements.summaryStatus = document.getElementById('summary-status');
        elements.reviewCommentBox = document.getElementById('review-comment-box');
        elements.reviewCommentText = document.getElementById('review-comment-text');
        elements.emptyState = document.getElementById('empty-state');
        elements.linesTableContainer = document.getElementById('lines-table-container');
        elements.linesTableBody = document.getElementById('payroll-lines-body');
        elements.actionFeedback = document.getElementById('action-feedback');
        elements.actionFeedbackMessage = document.getElementById('action-feedback-message');
        elements.btnCloseFeedback = document.getElementById('btn-close-feedback');
        elements.btnOpenApprove = document.getElementById('btn-open-approve');
        elements.btnOpenSendBack = document.getElementById('btn-open-send-back');
        elements.btnConfirmApprove = document.getElementById('btn-confirm-approve');
        elements.btnConfirmSendBack = document.getElementById('btn-confirm-send-back');
        elements.sendBackComment = document.getElementById('send-back-comment');
        elements.sendBackCommentError = document.getElementById('send-back-comment-error');
        elements.approveModalEl = document.getElementById('approve-modal');
        elements.sendBackModalEl = document.getElementById('send-back-modal');

        if (window.bootstrap && window.bootstrap.Modal) {
            approveModal = new window.bootstrap.Modal(elements.approveModalEl);
            sendBackModal = new window.bootstrap.Modal(elements.sendBackModalEl);
        }
    }

    function showPageState(state, message = '') {
        elements.loadingState.classList.add('d-none');
        elements.errorState.classList.add('d-none');
        elements.reviewContent.classList.add('d-none');

        switch (state) {
            case STATE.LOADING:
                elements.loadingState.classList.remove('d-none');
                break;
            case STATE.ERROR:
                elements.errorMessage.textContent = message || 'An error occurred while loading payroll run details.';
                elements.errorState.classList.remove('d-none');
                break;
            case STATE.NORMAL:
                elements.reviewContent.classList.remove('d-none');
                break;
        }
    }

    function showFeedback(type, message) {
        elements.actionFeedback.className = `alert alert-${type} alert-dismissible fade show`;
        elements.actionFeedbackMessage.textContent = message;
    }

    function hideFeedback() {
        elements.actionFeedback.classList.add('d-none');
    }

    function getRunIdFromUrl() {
        const params = new URLSearchParams(window.location.search);
        return params.get('runId');
    }

    function formatPeriod(period) {
        if (!period || !period.includes('-')) {
            return period || '—';
        }
        const [year, month] = period.split('-');
        const date = new Date(parseInt(year, 10), parseInt(month, 10) - 1);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text == null ? '' : String(text);
        return div.innerHTML;
    }

    function renderRunSummary(run) {
        elements.summaryPeriod.textContent = formatPeriod(run.payrollPeriod);
        elements.summaryClient.textContent = run.clientName || '—';
        elements.summaryEmployeeCount.textContent = run.employeeCount != null ? run.employeeCount : '—';

        const statusColor = run.statusColor || PayrollService.getStatusColor(run.status);
        elements.summaryStatus.innerHTML = `<span class="badge bg-${escapeHtml(statusColor)}">${escapeHtml(run.status)}</span>`;

        if (run.reviewComment) {
            elements.reviewCommentText.textContent = run.reviewComment;
            elements.reviewCommentBox.classList.remove('d-none');
        } else {
            elements.reviewCommentText.textContent = '';
            elements.reviewCommentBox.classList.add('d-none');
        }
    }

    function renderEmployeeLines(lines) {
        if (!lines || lines.length === 0) {
            elements.linesTableContainer.classList.add('d-none');
            elements.emptyState.classList.remove('d-none');
            elements.linesTableBody.innerHTML = '';
            return;
        }

        elements.emptyState.classList.add('d-none');
        elements.linesTableContainer.classList.remove('d-none');

        elements.linesTableBody.innerHTML = lines.map(line => {
            const lineBadgeColor = PayrollService.getStatusColor(line.status);
            return `
                <tr>
                    <td>
                        <div class="fw-medium">${escapeHtml(line.employeeName)}</div>
                        <small class="text-muted">${escapeHtml(line.employeeId)}</small>
                    </td>
                    <td class="text-end">${escapeHtml(line.gross)}</td>
                    <td class="text-end">${escapeHtml(line.deductions)}</td>
                    <td class="text-end fw-medium">${escapeHtml(line.net)}</td>
                    <td>
                        <span class="badge bg-${escapeHtml(lineBadgeColor)}">${escapeHtml(line.status)}</span>
                    </td>
                </tr>
            `;
        }).join('');
    }

    async function loadReview() {
        hideFeedback();
        showPageState(STATE.LOADING);

        if (!currentRunId) {
            showPageState(STATE.ERROR, 'No payroll run was selected. Please return to Payroll Runs and click View on a run.');
            return;
        }

        try {
            const result = await PayrollService.getPayrollRunReview(currentRunId);
            currentRun = result.run;
            renderRunSummary(currentRun);
            renderEmployeeLines(result.lines);
            showPageState(STATE.NORMAL);
        } catch (error) {
            console.error('Failed to load payroll run review:', error);
            showPageState(STATE.ERROR, error.message);
        }
    }

    function setActionButtonsDisabled(disabled) {
        elements.btnOpenApprove.disabled = disabled;
        elements.btnOpenSendBack.disabled = disabled;
        elements.btnConfirmApprove.disabled = disabled;
        elements.btnConfirmSendBack.disabled = disabled;
    }

    function clearSendBackValidation() {
        elements.sendBackComment.classList.remove('is-invalid');
        elements.sendBackCommentError.textContent = 'A comment is required before sending back this payroll run.';
    }

    async function handleConfirmApprove() {
        if (!currentRunId) return;

        setActionButtonsDisabled(true);
        try {
            const updatedRun = await PayrollService.approvePayrollRun(currentRunId);
            currentRun = updatedRun;
            renderRunSummary(currentRun);
            if (approveModal) {
                approveModal.hide();
            }
            showFeedback('success', 'Payroll run status updated to Approved (in-memory sample data).');
        } catch (error) {
            console.error('Failed to approve payroll run:', error);
            if (approveModal) {
                approveModal.hide();
            }
            showFeedback('danger', error.message || 'Failed to approve payroll run.');
        } finally {
            setActionButtonsDisabled(false);
        }
    }

    async function handleConfirmSendBack() {
        if (!currentRunId) return;

        const comment = elements.sendBackComment.value.trim();
        if (!comment) {
            elements.sendBackComment.classList.add('is-invalid');
            elements.sendBackComment.focus();
            return;
        }

        clearSendBackValidation();
        setActionButtonsDisabled(true);

        try {
            const updatedRun = await PayrollService.sendBackPayrollRun(currentRunId, comment);
            currentRun = updatedRun;
            renderRunSummary(currentRun);
            elements.sendBackComment.value = '';
            if (sendBackModal) {
                sendBackModal.hide();
            }
            showFeedback('warning', 'Payroll run status updated to Sent Back with your comment retained (in-memory sample data).');
        } catch (error) {
            console.error('Failed to send back payroll run:', error);
            elements.sendBackCommentError.textContent = error.message || 'Unable to send back payroll run.';
            elements.sendBackComment.classList.add('is-invalid');
        } finally {
            setActionButtonsDisabled(false);
        }
    }

    function bindEvents() {
        elements.btnRetry.addEventListener('click', () => {
            loadReview();
        });

        elements.btnCloseFeedback.addEventListener('click', () => {
            hideFeedback();
        });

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
        currentRunId = getRunIdFromUrl();
        await loadReview();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    return { init };
})();
