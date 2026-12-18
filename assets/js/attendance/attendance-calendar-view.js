import {
  getCalendarMonthData,
  getEmployeesList,
  getReferenceDate,
} from '../../../services/attendance-service.js';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function createAttendanceCalendarView({
  escapeHtml,
  getBadgeClass,
  populateSelect,
}) {
  const prevBtn = document.getElementById('btnPrevMonth');
  const nextBtn = document.getElementById('btnNextMonth');
  const monthTitle = document.getElementById('calendarMonthTitle');
  const employeeFilter = document.getElementById('calendarEmployeeFilter');
  const gridContainer = document.getElementById('calendarGridContainer');

  const refDate = getReferenceDate();
  const [refYear, refMonth] = refDate.split('-').map(Number);
  let currentYear = refYear || 2026;
  let currentMonthIndex = (refMonth ? refMonth - 1 : 11);

  function syncEmployeeFilter() {
    populateSelect(
      employeeFilter,
      getEmployeesList().map((emp) => ({
        value: emp.employeeCode,
        label: `${emp.fullName} (${emp.employeeCode})`,
      })),
      {
        defaultOption: { value: 'ALL', label: 'All Employees (Daily Summary)' },
        preserveValue: true,
      }
    );
  }

  function renderDayBadges(dayRecords, selectedEmployee) {
    if (dayRecords.length === 0) {
      return '<div class="small text-secondary mt-auto">No logs</div>';
    }

    if (selectedEmployee !== 'ALL') {
      const rec = dayRecords[0];
      return `
        <div class="mt-1">
          <span class="att-badge ${getBadgeClass(rec.status)}">${escapeHtml(rec.status)}</span>
        </div>
        <div class="small text-secondary mt-auto">${escapeHtml(
          rec.checkIn ? `${rec.checkIn} - ${rec.checkOut || '—'}` : rec.workingHours
        )}</div>
      `;
    }

    const counts = dayRecords.reduce((acc, rec) => {
      acc[rec.status] = (acc[rec.status] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(counts)
      .map(
        ([status, count]) =>
          `<div><span class="att-badge ${getBadgeClass(status)}">${escapeHtml(status)}: ${count}</span></div>`
      )
      .join('');
  }

  function render() {
    syncEmployeeFilter();

    monthTitle.textContent = `${MONTHS[currentMonthIndex]} ${currentYear}`;
    const selectedEmployee = employeeFilter.value || 'ALL';
    const byDate = getCalendarMonthData(currentYear, currentMonthIndex, selectedEmployee);

    const firstDayWeekday = new Date(currentYear, currentMonthIndex, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonthIndex + 1, 0).getDate();

    const headerCells = WEEKDAYS.map(
      (day) => `<div class="att-calendar-weekday">${day}</div>`
    ).join('');

    const leadingBlanks = Array.from({ length: firstDayWeekday })
      .map(() => '<div class="att-calendar-day att-calendar-day--empty" aria-hidden="true"></div>')
      .join('');

    const dayCells = [];
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateStr = `${currentYear}-${String(currentMonthIndex + 1).padStart(2, '0')}-${String(
        day
      ).padStart(2, '0')}`;
      const dayRecords = byDate[dateStr] || [];
      const isToday = dateStr === refDate;

      dayCells.push(`
        <div class="att-calendar-day ${isToday ? 'att-calendar-day--today' : ''}">
          <div class="d-flex justify-content-between align-items-center">
            <span class="att-day-num">${day}</span>
            ${isToday ? '<span class="small text-primary fw-semibold">Today</span>' : ''}
          </div>
          ${renderDayBadges(dayRecords, selectedEmployee)}
        </div>
      `);
    }

    gridContainer.innerHTML = `<div class="att-calendar-grid">${headerCells}${leadingBlanks}${dayCells.join(
      ''
    )}</div>`;
  }

  prevBtn.addEventListener('click', () => {
    currentMonthIndex -= 1;
    if (currentMonthIndex < 0) {
      currentMonthIndex = 11;
      currentYear -= 1;
    }
    render();
  });

  nextBtn.addEventListener('click', () => {
    currentMonthIndex += 1;
    if (currentMonthIndex > 11) {
      currentMonthIndex = 0;
      currentYear += 1;
    }
    render();
  });

  employeeFilter.addEventListener('change', render);

  return { render };
}
