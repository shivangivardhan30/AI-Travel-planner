document.addEventListener('DOMContentLoaded', () => {
    const subjectsContainer = document.getElementById('subjectsContainer');
    const subjectCountBadge = document.getElementById('subjectCountBadge');
    const btnAddSubject = document.getElementById('btnAddSubject');
    const btnSampleData = document.getElementById('btnSampleData');
    const plannerForm = document.getElementById('plannerForm');
    const totalHoursInput = document.getElementById('totalHours');
    const btnGenerate = document.getElementById('btnGenerate');
    const formError = document.getElementById('formError');

    const resultsSection = document.getElementById('resultsSection');
    const statTotalHours = document.getElementById('statTotalHours');
    const statMostUrgent = document.getElementById('statMostUrgent');
    const statProgress = document.getElementById('statProgress');
    const progressFill = document.getElementById('progressFill');

    const donutChart = document.getElementById('donutChart');
    const donutTotalValue = document.getElementById('donutTotalValue');
    const donutLegend = document.getElementById('donutLegend');

    const calendarTitle = document.getElementById('calendarTitle');
    const calendarGrid = document.getElementById('calendarGrid');
    const calendarLegend = document.getElementById('calendarLegend');
    const calPrev = document.getElementById('calPrev');
    const calNext = document.getElementById('calNext');

    const dailyView = document.getElementById('dailyView');
    const weeklyView = document.getElementById('weeklyView');
    const timetableBody = document.getElementById('timetableBody');
    const btnPrint = document.getElementById('btnPrint');
    const tabButtons = document.querySelectorAll('.tab-btn');
    const presetButtons = document.querySelectorAll('.preset-btn');

    // Harmonized Royal Blue & Indigo chart palette with warm contrast
    const CHART_COLORS = [
        '#2D46B9', // Royal Blue
        '#4F46E5', // Indigo
        '#6366F1', // Soft Indigo
        '#0EA5E9', // Sky Blue
        '#D97706', // Warm Amber accent
        '#0F766E'  // Deep Teal
    ];

    let currentSchedule = [];
    let calendarMonth = new Date().getMonth();
    let calendarYear = new Date().getFullYear();

    function getFutureDateString(daysFromNow) {
        const date = new Date();
        date.setDate(date.getDate() + daysFromNow);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    function getTodayDateString() {
        return getFutureDateString(0);
    }

    function createSubjectRow(name = '', examDate = '') {
        const row = document.createElement('div');
        row.className = 'subject-row';

        const nameInput = document.createElement('input');
        nameInput.type = 'text';
        nameInput.className = 'subject-name';
        nameInput.required = true;
        nameInput.placeholder = 'e.g. Operating Systems';
        nameInput.value = name;

        const dateInput = document.createElement('input');
        dateInput.type = 'date';
        dateInput.className = 'exam-date';
        dateInput.required = true;
        dateInput.min = getTodayDateString();
        dateInput.value = examDate;

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'btn-remove';
        removeBtn.setAttribute('aria-label', 'Remove subject');
        removeBtn.innerHTML = `
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
        `;

        row.append(nameInput, dateInput, removeBtn);
        return row;
    }

    function updateRowState() {
        const rows = subjectsContainer.querySelectorAll('.subject-row');
        const btns = subjectsContainer.querySelectorAll('.btn-remove');
        btns.forEach(btn => {
            btn.disabled = rows.length === 1;
        });
        subjectCountBadge.textContent = `${rows.length} ${rows.length === 1 ? 'Subject' : 'Subjects'}`;
    }

    function syncPresetHighlight() {
        const val = totalHoursInput.value;
        presetButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.hours === val);
        });
    }

    function showError(message) {
        if (!message) {
            formError.classList.add('hidden');
            formError.textContent = '';
            return;
        }
        formError.textContent = message;
        formError.classList.remove('hidden');
    }

    const initialDateInput = subjectsContainer.querySelector('.exam-date');
    if (initialDateInput) {
        initialDateInput.min = getTodayDateString();
    }
    updateRowState();

    presetButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            totalHoursInput.value = btn.dataset.hours;
            syncPresetHighlight();
        });
    });

    totalHoursInput.addEventListener('input', syncPresetHighlight);

    btnAddSubject.addEventListener('click', () => {
        subjectsContainer.appendChild(createSubjectRow());
        updateRowState();
    });

    subjectsContainer.addEventListener('click', (e) => {
        const removeBtn = e.target.closest('.btn-remove');
        if (removeBtn && !removeBtn.disabled) {
            removeBtn.closest('.subject-row').remove();
            updateRowState();
        }
    });

    btnSampleData.addEventListener('click', () => {
        showError('');
        totalHoursInput.value = '6';
        syncPresetHighlight();
        subjectsContainer.innerHTML = '';

        const samples = [
            { name: 'DSA', date: getFutureDateString(2) },
            { name: 'DBMS', date: getFutureDateString(5) },
            { name: 'Operating Systems', date: getFutureDateString(9) },
            { name: 'Computer Networks', date: getFutureDateString(14) }
        ];

        samples.forEach(s => {
            subjectsContainer.appendChild(createSubjectRow(s.name, s.date));
        });
        updateRowState();
        plannerForm.dispatchEvent(new Event('submit', { cancelable: true }));
    });

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;
            tabButtons.forEach(b => {
                const isActive = b === btn;
                b.classList.toggle('active', isActive);
                b.setAttribute('aria-selected', String(isActive));
            });

            if (tab === 'daily') {
                dailyView.classList.remove('hidden');
                weeklyView.classList.add('hidden');
            } else {
                dailyView.classList.add('hidden');
                weeklyView.classList.remove('hidden');
            }
        });
    });

    btnPrint.addEventListener('click', () => {
        window.print();
    });

    calPrev.addEventListener('click', () => {
        calendarMonth -= 1;
        if (calendarMonth < 0) {
            calendarMonth = 11;
            calendarYear -= 1;
        }
        renderCalendar(currentSchedule);
    });

    calNext.addEventListener('click', () => {
        calendarMonth += 1;
        if (calendarMonth > 11) {
            calendarMonth = 0;
            calendarYear += 1;
        }
        renderCalendar(currentSchedule);
    });

    function updateProgress() {
        const checks = dailyView.querySelectorAll('.item-check');
        if (checks.length === 0) {
            statProgress.textContent = '0%';
            progressFill.style.width = '0%';
            return;
        }
        let doneCount = 0;
        checks.forEach(chk => {
            const parent = chk.closest('.schedule-item');
            if (chk.checked) {
                doneCount += 1;
                parent.classList.add('completed');
            } else {
                parent.classList.remove('completed');
            }
        });
        const pct = Math.round((doneCount / checks.length) * 100);
        statProgress.textContent = `${pct}%`;
        progressFill.style.width = `${pct}%`;
    }

    function formatDaysText(daysLeft) {
        if (daysLeft === 0) return 'Exam today';
        if (daysLeft === 1) return '1 day left';
        return `${daysLeft} days left`;
    }

    function renderDonutChart(schedule, totalHours) {
        donutChart.innerHTML = '';
        donutLegend.innerHTML = '';
        donutTotalValue.textContent = `${totalHours}h`;

        const radius = 56;
        const circumference = 2 * Math.PI * radius;
        const sumHours = schedule.reduce((sum, item) => sum + item.hours, 0) || totalHours;

        // Track ring
        const track = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        track.setAttribute('cx', '80');
        track.setAttribute('cy', '80');
        track.setAttribute('r', String(radius));
        track.setAttribute('fill', 'none');
        track.setAttribute('stroke', '#EDE4D3');
        track.setAttribute('stroke-width', '22');
        donutChart.appendChild(track);

        let cumulativeOffset = 0;

        schedule.forEach((item, index) => {
            const color = CHART_COLORS[index % CHART_COLORS.length];
            const ratio = sumHours > 0 ? item.hours / sumHours : 0;
            const segmentLen = ratio * circumference;

            if (segmentLen > 0) {
                const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                circle.setAttribute('cx', '80');
                circle.setAttribute('cy', '80');
                circle.setAttribute('r', String(radius));
                circle.setAttribute('class', 'donut-segment');
                circle.setAttribute('stroke', color);
                circle.setAttribute('stroke-dasharray', `${segmentLen} ${circumference}`);
                circle.setAttribute('stroke-dashoffset', String(-cumulativeOffset));

                const titleEl = document.createElementNS('http://www.w3.org/2000/svg', 'title');
                titleEl.textContent = `${item.subject}: ${item.time} (${item.sharePercent}%)`;
                circle.appendChild(titleEl);

                donutChart.appendChild(circle);
                cumulativeOffset += segmentLen;
            }

            const li = document.createElement('li');
            li.className = 'legend-item';

            const left = document.createElement('div');
            left.className = 'legend-left';

            const swatch = document.createElement('span');
            swatch.className = 'legend-swatch';
            swatch.style.backgroundColor = color;

            const nameSpan = document.createElement('span');
            nameSpan.className = 'legend-name';
            nameSpan.textContent = item.subject;

            left.append(swatch, nameSpan);

            const hrsSpan = document.createElement('span');
            hrsSpan.className = 'legend-hours';
            hrsSpan.textContent = `${item.hours}h`;

            li.append(left, hrsSpan);
            donutLegend.appendChild(li);
        });
    }

    function renderCalendar(schedule) {
        const monthNames = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];
        calendarTitle.textContent = `${monthNames[calendarMonth]} ${calendarYear}`;

        const examMap = new Map();
        schedule.forEach(item => {
            if (!item.examDate) return;
            if (!examMap.has(item.examDate)) {
                examMap.set(item.examDate, []);
            }
            examMap.get(item.examDate).push(item.subject);
        });

        const firstDay = new Date(calendarYear, calendarMonth, 1).getDay(); // 0=Sun..6=Sat
        const leadingEmpty = firstDay === 0 ? 6 : firstDay - 1; // Mon-first grid
        const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
        const todayStr = getTodayDateString();

        calendarGrid.innerHTML = '';

        for (let i = 0; i < leadingEmpty; i++) {
            const emptyCell = document.createElement('div');
            emptyCell.className = 'cal-day empty';
            calendarGrid.appendChild(emptyCell);
        }

        const monthEvents = [];

        for (let day = 1; day <= daysInMonth; day++) {
            const cell = document.createElement('div');
            cell.className = 'cal-day';
            cell.textContent = String(day);

            const dateStr = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            if (dateStr === todayStr) {
                cell.classList.add('today');
                cell.title = 'Today';
            }

            if (examMap.has(dateStr)) {
                const subjectsOnDay = examMap.get(dateStr);
                cell.classList.add('has-exam');
                cell.title = `Exam: ${subjectsOnDay.join(', ')}`;
                monthEvents.push({ day, subjects: subjectsOnDay });
            }

            calendarGrid.appendChild(cell);
        }

        calendarLegend.innerHTML = '';
        if (monthEvents.length === 0) {
            const emptyNote = document.createElement('span');
            emptyNote.className = 'visual-caption';
            emptyNote.textContent = 'No exams scheduled in this month.';
            calendarLegend.appendChild(emptyNote);
        } else {
            monthEvents.forEach(ev => {
                const chip = document.createElement('span');
                chip.className = 'cal-event-chip';
                chip.textContent = `${monthNames[calendarMonth].slice(0, 3)} ${ev.day}: ${ev.subjects.join(', ')}`;
                calendarLegend.appendChild(chip);
            });
        }
    }

    function renderResults(data) {
        const { schedule, weeklyTimetable = [], totalHours } = data;
        currentSchedule = schedule;

        // Jump calendar to the nearest exam's month so exams are immediately visible
        if (schedule.length > 0 && schedule[0].examDate) {
            const [yr, mo] = schedule[0].examDate.split('-').map(Number);
            if (!isNaN(yr) && !isNaN(mo)) {
                calendarYear = yr;
                calendarMonth = mo - 1;
            }
        }

        statTotalHours.textContent = `${totalHours} hrs`;
        statMostUrgent.textContent = schedule.length > 0
            ? `${schedule[0].subject} (${formatDaysText(schedule[0].daysLeft)})`
            : '-';

        renderDonutChart(schedule, totalHours);
        renderCalendar(schedule);

        dailyView.innerHTML = '';
        schedule.forEach((item, index) => {
            const color = CHART_COLORS[index % CHART_COLORS.length];

            const card = document.createElement('div');
            card.className = 'schedule-item';

            const top = document.createElement('div');
            top.className = 'item-top';

            const left = document.createElement('div');
            left.className = 'item-left';

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'item-check';
            checkbox.id = `subject-check-${index}`;
            checkbox.addEventListener('change', updateProgress);

            const titleWrap = document.createElement('div');
            const titleLabel = document.createElement('label');
            titleLabel.className = 'item-title';
            titleLabel.setAttribute('for', checkbox.id);
            titleLabel.textContent = item.subject;

            const meta = document.createElement('div');
            meta.className = 'item-meta';
            meta.textContent = `${formatDaysText(item.daysLeft)} • ${item.sharePercent}% share`;

            titleWrap.append(titleLabel, meta);
            left.append(checkbox, titleWrap);

            const right = document.createElement('div');
            right.className = 'item-right';

            const badge = document.createElement('span');
            const level = (item.priorityLevel || 'Normal').toLowerCase();
            badge.className = `badge badge-${level}`;
            badge.textContent = `${item.priorityLevel || 'Normal'} Priority`;

            const timeEl = document.createElement('span');
            timeEl.className = 'item-time';
            timeEl.textContent = item.time;

            right.append(badge, timeEl);
            top.append(left, right);

            const bar = document.createElement('div');
            bar.className = 'allocation-bar';
            const fill = document.createElement('div');
            fill.className = 'allocation-fill';
            fill.style.width = `${Math.max(item.sharePercent, 4)}%`;
            fill.style.backgroundColor = color;
            bar.appendChild(fill);

            card.append(top, bar);
            dailyView.appendChild(card);
        });

        timetableBody.innerHTML = '';
        weeklyTimetable.forEach(entry => {
            const tr = document.createElement('tr');

            const dayTd = document.createElement('td');
            dayTd.className = 'day-cell';
            dayTd.textContent = entry.day;

            const subjTd = document.createElement('td');
            subjTd.textContent = entry.subject;

            const timeTd = document.createElement('td');
            timeTd.className = 'time-cell';
            timeTd.textContent = entry.time;

            tr.append(dayTd, subjTd, timeTd);
            timetableBody.appendChild(tr);
        });

        updateProgress();
        resultsSection.classList.remove('hidden');
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    plannerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        showError('');

        const totalHours = parseFloat(totalHoursInput.value);
        if (isNaN(totalHours) || totalHours <= 0 || totalHours > 24) {
            showError('Please enter daily study hours between 0.5 and 24.');
            return;
        }

        const subjectRows = subjectsContainer.querySelectorAll('.subject-row');
        const subjects = [];
        for (const row of subjectRows) {
            const name = row.querySelector('.subject-name').value.trim();
            const examDate = row.querySelector('.exam-date').value;
            if (!name || !examDate) {
                showError('Please fill in both the subject name and exam date for every row.');
                return;
            }
            subjects.push({ name, examDate });
        }

        btnGenerate.disabled = true;

        try {
            const response = await fetch('/api/generate-plan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ totalHours, subjects })
            });

            const data = await response.json();

            if (!response.ok) {
                showError(data.error || 'Unable to generate schedule.');
            } else {
                renderResults(data);
            }
        } catch (error) {
            showError('Failed to connect to the server. Please make sure the server is running.');
            console.error('Error:', error);
        } finally {
            btnGenerate.disabled = false;
        }
    });
});
