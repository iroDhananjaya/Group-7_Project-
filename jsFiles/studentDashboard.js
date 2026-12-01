import { supabase } from './supabaseClient.js';

const userName = document.getElementById('userName');
const monthTitle = document.getElementById('monthTitle');
const onTimeCount = document.getElementById('onTime');
const percentage = document.getElementById('percent');
const lateCount = document.getElementById('late');
const totalMarked = document.getElementById('totalMarked');
const prevMonthBtn = document.getElementById('prevMonth');
const nextMonthBtn = document.getElementById('nextMonth');
const monthHint = document.getElementById('monthHint');
const monthLabels = document.querySelectorAll('.monthText');
const chart = document.getElementById('chart');

let studentId;

const currentMonth = new Date();
currentMonth.setDate(1);
currentMonth.setHours(0, 0, 0, 0);

let viewedMonth = new Date(currentMonth);
let latestRequest = 0;

async function initializeDashboard() {
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError) {
        throw authError;
    }

    if (!user?.email) {
        throw new Error('User is not authenticated');
    }

    const fallbackName = user.user_metadata?.full_name
        || user.user_metadata?.name
        || user.email;
    userName.textContent = fallbackName;

    const { data: student, error } = await supabase
        .from('students')
        .select('student_id, full_name')
        .ilike('email', user.email.trim())
        .maybeSingle();

    if (error) {
        throw error;
    }

    if (!student) {
        throw new Error('No student profile found for the signed-in user');
    }

    studentId = student.student_id;
    userName.textContent = student.full_name || fallbackName;
    await updateMonth();
}

function isCurrentMonth(date) {
    return date.getFullYear() === currentMonth.getFullYear() &&
        date.getMonth() === currentMonth.getMonth();
}

async function getAttendanceCount(start, end, status) {
    let query = supabase
        .from('attendance')
        .select('student_id', { count: 'exact', head: true })
        .eq('student_id', studentId)
        .gte('marked_date', start.toISOString())
        .lt('marked_date', end.toISOString());

    if (status) {
        query = query.eq('status', status);
    }

    const { count, error } = await query;
    if (error) {
        throw error;
    }

    return count ?? 0;
}

async function getOnTimeAttendanceDates(start, end) {
    const { data, error } = await supabase
        .from('attendance')
        .select('marked_date')
        .eq('student_id', studentId)
        .eq('status', 'early')
        .gte('marked_date', start.toISOString())
        .lt('marked_date', end.toISOString());

    if (error) {
        throw error;
    }

    return data.map((record) => record.marked_date);
}

function drawChart(attendanceDates, daysInMonth) {
    const weekCount = Math.ceil(daysInMonth / 7);
    const weeklyCounts = Array(weekCount).fill(0);

    attendanceDates.forEach((attendanceDate) => {
        if (!attendanceDate) {
            return;
        }

        const date = new Date(attendanceDate);
        const day = date.getDate();
        if (Number.isFinite(day) && day > 0) {
            weeklyCounts[Math.ceil(day / 7) - 1]++;
        }
    });

    const maxCount = Math.max(...weeklyCounts, 1);
    chart.innerHTML = weeklyCounts.map((count, index) => {
        const height = (count / maxCount) * 85;
        return `
            <div class="bar-col" title="Week ${index + 1}: ${count} on time">
                <span class="bar-value">${count}</span>
                <div class="bar" style="height:${height}%"></div>
            </div>
        `;
    }).join('');
}

async function updateMonth() {
    const requestId = ++latestRequest;
    const start = new Date(viewedMonth.getFullYear(), viewedMonth.getMonth(), 1);
    const end = new Date(viewedMonth.getFullYear(), viewedMonth.getMonth() + 1, 1);
    const label = viewedMonth.toLocaleString('default', {
        month: 'long',
        year: 'numeric'
    });

    monthTitle.textContent = label;
    monthLabels.forEach((element) => {
        element.textContent = label;
    });
    monthHint.style.display = isCurrentMonth(viewedMonth) ? 'block' : 'none';
    monthHint.textContent = 'You are viewing the current month.';
    prevMonthBtn.disabled = false;
    nextMonthBtn.disabled = isCurrentMonth(viewedMonth);

    onTimeCount.textContent = '...';
    lateCount.textContent = '...';
    percentage.textContent = '...';
    totalMarked.textContent = 'Total marked: ...';
    chart.textContent = 'Loading attendance chart...';

    try {
        const daysInMonth = new Date(
            viewedMonth.getFullYear(),
            viewedMonth.getMonth() + 1,
            0
        ).getDate();
        const [onTime, late, total, attendanceDates] = await Promise.all([
            getAttendanceCount(start, end, 'early'),
            getAttendanceCount(start, end, 'late'),
            getAttendanceCount(start, end),
            getOnTimeAttendanceDates(start, end)
        ]);

        if (requestId !== latestRequest) {
            return;
        }

        onTimeCount.textContent = onTime;
        lateCount.textContent = late;
        percentage.textContent = total > 0
            ? `${((onTime / total) * 100).toFixed(2)}%`
            : '0%';
        totalMarked.textContent = `Total marked: ${total}`;
        chart.setAttribute('aria-label', `On-time attendance per week for ${label}`);
        drawChart(attendanceDates, daysInMonth);
    } catch (error) {
        console.error('Error fetching attendance for selected month:', error);
        if (requestId !== latestRequest) {
            return;
        }

        onTimeCount.textContent = '—';
        lateCount.textContent = '—';
        percentage.textContent = '—';
        totalMarked.textContent = 'Total marked: —';
        chart.textContent = 'Attendance chart unavailable.';
    }
}

prevMonthBtn.addEventListener('click', () => {
    viewedMonth = new Date(viewedMonth.getFullYear(), viewedMonth.getMonth() - 1, 1);
    updateMonth();
});

nextMonthBtn.addEventListener('click', () => {
    if (!isCurrentMonth(viewedMonth)) {
        viewedMonth = new Date(viewedMonth.getFullYear(), viewedMonth.getMonth() + 1, 1);
        updateMonth();
    }
});

prevMonthBtn.disabled = true;
nextMonthBtn.disabled = true;

initializeDashboard().catch((error) => {
    console.error('Error initializing student dashboard:', error);
    onTimeCount.textContent = '—';
    lateCount.textContent = '—';
    percentage.textContent = '—';
    totalMarked.textContent = 'Total marked: —';
    chart.textContent = 'Attendance chart unavailable.';
});
