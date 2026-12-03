const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const DAYS_OF_WEEK = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday'
];

function formatHours(val) {
    const rounded = Math.round(val * 10) / 10;
    return `${rounded} ${rounded === 1 ? 'hour' : 'hours'}`;
}

app.post('/api/generate-plan', (req, res) => {
    const { subjects, totalHours } = req.body;
    const hours = parseFloat(totalHours);

    if (!subjects || !Array.isArray(subjects) || isNaN(hours) || hours <= 0) {
        return res.status(400).json({ error: 'Invalid inputs. Please enter valid study hours and subjects.' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const validSubjects = [];

    for (const subject of subjects) {
        const name = typeof subject.name === 'string' ? subject.name.trim() : '';
        if (!name || !subject.examDate) continue;

        const parts = String(subject.examDate).split('-').map(Number);
        if (parts.length !== 3 || parts.some(isNaN)) continue;

        const [year, month, day] = parts;
        const examDate = new Date(year, month - 1, day);
        examDate.setHours(0, 0, 0, 0);

        const timeDiff = examDate.getTime() - today.getTime();
        const rawDaysLeft = Math.round(timeDiff / (1000 * 3600 * 24));

        if (rawDaysLeft < 0) {
            continue;
        }

        const effectiveDays = Math.max(rawDaysLeft, 0.5);
        const priority = 1 / effectiveDays;

        validSubjects.push({
            name,
            examDate: subject.examDate,
            daysLeft: rawDaysLeft,
            priority
        });
    }

    if (validSubjects.length === 0) {
        return res.status(400).json({ error: 'No valid subjects found. Exam dates must be today or in the future.' });
    }

    validSubjects.sort((a, b) => b.priority - a.priority);

    const totalPriority = validSubjects.reduce((sum, s) => sum + s.priority, 0);

    // Allocate rounded tenths so total sums cleanly to requested hours
    const targetTenths = Math.round(hours * 10);
    const rawAllocations = validSubjects.map(subject => {
        const exactTenths = (subject.priority / totalPriority) * targetTenths;
        return {
            subject,
            floored: Math.floor(exactTenths),
            remainder: exactTenths - Math.floor(exactTenths)
        };
    });

    let allocatedTenths = rawAllocations.reduce((sum, item) => sum + item.floored, 0);
    const byRemainder = [...rawAllocations].sort((a, b) => b.remainder - a.remainder);
    let idx = 0;
    while (allocatedTenths < targetTenths && byRemainder.length > 0) {
        byRemainder[idx % byRemainder.length].floored += 1;
        allocatedTenths += 1;
        idx += 1;
    }

    const schedule = rawAllocations.map(({ subject, floored }) => {
        const studyHours = floored / 10;
        const sharePercent = Math.round((subject.priority / totalPriority) * 100);
        let priorityLevel = 'Normal';
        if (subject.daysLeft <= 3) {
            priorityLevel = 'High';
        } else if (subject.daysLeft <= 7) {
            priorityLevel = 'Medium';
        }

        return {
            subject: subject.name,
            examDate: subject.examDate,
            hours: studyHours,
            time: formatHours(studyHours),
            daysLeft: subject.daysLeft,
            sharePercent,
            priorityLevel
        };
    });

    // Generate 7-day timetable rotating focus on non-zero subjects
    const weeklyTimetable = [];
    const todayJsDay = new Date().getDay(); // 0=Sun..6=Sat
    const startIdx = todayJsDay === 0 ? 6 : todayJsDay - 1; // convert to Mon=0..Sun=6

    for (let offset = 0; offset < 7; offset++) {
        const dayName = DAYS_OF_WEEK[(startIdx + offset) % 7];
        const activeForDay = schedule.filter(item => item.daysLeft >= offset && item.hours > 0);

        if (activeForDay.length === 0) {
            weeklyTimetable.push({
                day: dayName,
                subject: 'All listed exams completed',
                time: '-'
            });
            continue;
        }

        for (const item of activeForDay) {
            weeklyTimetable.push({
                day: dayName,
                subject: item.subject,
                time: item.time
            });
        }
    }

    res.json({
        totalHours: Math.round(hours * 10) / 10,
        schedule,
        weeklyTimetable
    });
});

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
