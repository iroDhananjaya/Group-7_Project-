import { supabase } from './supabaseClient.js';

const userName = document.getElementById('userName');
const dutyName = document.getElementById('dutyName');
const monthTitle = document.getElementById('monthTitle');
const chartMonth = document.getElementById('chartMonth');
const onTimeCount = document.getElementById('onTime');
const percentage = document.getElementById('percent');
const lateCount = document.getElementById('late');
const prevMonthBtn = document.getElementById('prevMonth');
const nextMonthBtn = document.getElementById('nextMonth');
const weeks = document.getElementById('weeks');
const weekNames = document.getElementById('weekNames');

const closeMenuBtn = document.getElementById("closeMenuBtn");
const menuSectionContainer = document.getElementById("menuSectionContainer");
const menuBtn = document.getElementById("menuBtn");

menuBtn.addEventListener('click', ()=>{
    menuSectionContainer.style = "display:block;";
});

closeMenuBtn.addEventListener('click', ()=>{
    menuSectionContainer.style = "display:none;";
});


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
    dutyName.textContent = fallbackName;

    const { data: student, error } = await supabase
        .from('students')
        .select('student_id, full_name, is_active')
        .ilike('email', user.email.trim())
        .eq('is_active', true)
        .maybeSingle();

    if (error) {
        throw error;
    }

    if (!student) {
        await supabase.auth.signOut();
        window.location.replace('/Group-7_Project-/htmlFiles/studentLogin.html');
        return;
    }

    studentId = student.student_id;
    userName.textContent = student.full_name || fallbackName;
    dutyName.textContent = student.full_name || fallbackName;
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
    weeks.style.gridTemplateColumns = `repeat(${weekCount}, 1fr)`;
    weekNames.style.gridTemplateColumns = `repeat(${weekCount}, 1fr)`;
    weeks.innerHTML = weeklyCounts.map((count, index) => {
        const height = (count / maxCount) * 85;
        return `
            <div class="week-col" title="Week ${index + 1}: ${count} on-time days">
                <span class="week-count">${count}d</span>
                <div class="track">
                    <div class="fill" style="height:${height}%"></div>
                </div>
            </div>
        `;
    }).join('');
    weekNames.innerHTML = weeklyCounts.map((_, index) =>
        `<span>Week ${index + 1}</span>`
    ).join('');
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
    chartMonth.textContent = label;
    prevMonthBtn.disabled = false;
    nextMonthBtn.disabled = isCurrentMonth(viewedMonth);

    onTimeCount.textContent = '...';
    lateCount.textContent = '...';
    percentage.textContent = '...';
    weeks.textContent = 'Loading attendance chart...';
    weekNames.textContent = '';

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
        weeks.setAttribute('aria-label', `On-time attendance per week for ${label}`);
        drawChart(attendanceDates, daysInMonth);
    } catch (error) {
        console.error('Error fetching attendance for selected month:', error);
        if (requestId !== latestRequest) {
            return;
        }

        onTimeCount.textContent = '—';
        lateCount.textContent = '—';
        percentage.textContent = '—';
        weeks.textContent = 'Attendance chart unavailable.';
        weekNames.textContent = '';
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
    weeks.textContent = 'Attendance chart unavailable.';
    weekNames.textContent = '';
});
