import {
  commitValidImportRows,
  getSampleCsvContent,
  parseAndValidateCsvImport,
} from '../../../services/attendance-service.js';

export function createAttendanceImportView({
  escapeHtml,
  getBadgeClass,
  showAlert,
  onDataChanged,
}) {
  const fileInput = document.getElementById('attCsvFileInput');
  const downloadSampleBtn = document.getElementById('btnDownloadSampleCsv');
  const clearBtn = document.getElementById('btnClearImportPreview');
  const commitBtn = document.getElementById('btnCommitValidImport');
  const validationBanner = document.getElementById('importValidationBanner');
  const summaryRow = document.getElementById('importSummaryRow');
  const tableWrap = document.getElementById('importPreviewTableWrap');
  const tableBody = document.getElementById('importPreviewTableBody');
  const emptyPrompt = document.getElementById('importEmptyPrompt');

  let previewResult = null;

  function resetPreview() {
    previewResult = null;
    fileInput.value = '';
    validationBanner.innerHTML = '';
    summaryRow.classList.add('d-none');
    summaryRow.classList.remove('d-flex');
    tableWrap.classList.add('d-none');
    clearBtn.classList.add('d-none');
    emptyPrompt.classList.remove('d-none');
    commitBtn.disabled = true;
  }

  function renderPreview() {
    if (!previewResult) {
      resetPreview();
      return;
    }

    const { rows, summary } = previewResult;
    emptyPrompt.classList.add('d-none');
    tableWrap.classList.remove('d-none');
    clearBtn.classList.remove('d-none');
    summaryRow.classList.remove('d-none');
    summaryRow.classList.add('d-flex');

    summaryRow.innerHTML = `
      <span class="badge text-bg-light border">Total Rows: ${summary.total}</span>
      <span class="att-badge att-badge--valid">Valid: ${summary.valid}</span>
      <span class="att-badge att-badge--duplicate">Duplicates: ${summary.duplicate}</span>
      <span class="att-badge att-badge--invalid">Invalid: ${summary.invalid}</span>
    `;

    if (summary.invalid > 0 || summary.duplicate > 0) {
      validationBanner.innerHTML = `
        <div class="alert alert-warning py-2 small mb-0" role="alert">
          ${summary.invalid + summary.duplicate} row(s) have validation or duplicate errors and will
          <strong>not</strong> be imported. Only the ${summary.valid} valid row(s) can be applied.
        </div>
      `;
    } else {
      validationBanner.innerHTML = `
        <div class="alert alert-success py-2 small mb-0" role="alert">
          All ${summary.valid} row(s) passed validation and are ready to import.
        </div>
      `;
    }

    commitBtn.disabled = summary.valid === 0;

    tableBody.innerHTML = rows
      .map((row) => {
        const stateLabel =
          row.validationState.charAt(0).toUpperCase() + row.validationState.slice(1);
        const detailsText =
          row.errors.length > 0
            ? row.errors.map((err) => escapeHtml(err)).join('<br />')
            : '<span class="text-success">Ready to import</span>';

        return `
          <tr>
            <td class="small text-secondary">${row.rowNumber}</td>
            <td>
              <div class="fw-medium">${escapeHtml(row.employeeName)}</div>
              <div class="small text-secondary">${escapeHtml(row.employeeCode || 'Missing ID')}</div>
            </td>
            <td>${escapeHtml(row.attendanceDate || '—')}</td>
            <td>${escapeHtml(row.checkIn || '—')} / ${escapeHtml(row.checkOut || '—')}</td>
            <td>${escapeHtml(row.status || '—')}</td>
            <td><span class="att-badge ${getBadgeClass(row.validationState)}">${escapeHtml(stateLabel)}</span></td>
            <td class="small ${row.errors.length > 0 ? 'text-danger' : ''}">${detailsText}</td>
          </tr>
        `;
      })
      .join('');
  }

  fileInput.addEventListener('change', async (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    try {
      const text = await file.text();
      previewResult = parseAndValidateCsvImport(text);
      renderPreview();
    } catch (error) {
      previewResult = null;
      tableWrap.classList.add('d-none');
      summaryRow.classList.add('d-none');
      clearBtn.classList.remove('d-none');
      emptyPrompt.classList.add('d-none');
      commitBtn.disabled = true;
      validationBanner.innerHTML = `
        <div class="alert alert-danger py-2 small mb-0" role="alert">${escapeHtml(error.message)}</div>
      `;
    }
  });

  commitBtn.addEventListener('click', () => {
    if (!previewResult) return;

    try {
      const result = commitValidImportRows(previewResult.rows);
      onDataChanged();
      resetPreview();
      showAlert(
        `Imported ${result.importedCount} valid attendance record(s). Skipped ${result.skippedCount} invalid/duplicate row(s).`,
        'success'
      );
    } catch (error) {
      showAlert(error.message, 'danger');
    }
  });

  clearBtn.addEventListener('click', resetPreview);

  downloadSampleBtn.addEventListener('click', () => {
    const blob = new Blob([getSampleCsvContent()], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sample-attendance-import.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  });

  return {
    render: () => {
      if (previewResult) renderPreview();
    },
  };
}
