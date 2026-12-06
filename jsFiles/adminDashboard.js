import { supabase } from './supabaseClient.js';

const userName = document.getElementById('userName');
const dayTitle = document.getElementById('dayTitle');
const onTimeCount = document.getElementById('onTime');
const percentage = document.getElementById('percent');
const lateCount = document.getElementById('late');
const totalMarked = document.getElementById('totalMarked');
const prevDayBtn = document.getElementById('prevDay');
const nextDayBtn = document.getElementById('nextDay');
const dayHint = document.getElementById('dayHint');
const monthLabels = document.querySelectorAll('.monthText');
const chart = document.getElementById('chart');
const onTimeList = document.getElementById('onTimeList');
const lateList = document.getElementById('lateList');

const closeMenuBtn = document.getElementById("closeMenuBtn");
const menuSectionContainer = document.getElementById("menuSectionContainer");
const menuBtn = document.getElementById("menuBtn");

menuBtn.addEventListener('click', ()=>{
    menuSectionContainer.style = "display:block;";
});

closeMenuBtn.addEventListener('click', ()=>{
    menuSectionContainer.style = "display:none;";
});

function getColomboDateOnly(date = new Date()) {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Colombo',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).formatToParts(date).reduce((values, part) => {
        values[part.type] = part.value;
        return values;
    }, {});

    return new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)));
}

const currentDay = getColomboDateOnly();
let viewedDay = new Date(currentDay);

function toDateOnly(date) {
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function getViewedDateOnly() {
    return toDateOnly(viewedDay);
}

function formatDay(date) {
    return date.toLocaleDateString('en-GB', {
        timeZone: 'UTC',
        year: 'numeric',
        month: 'long',
        day: '2-digit'
    });
}

function isCurrentDay(date) {
    return date.getUTCFullYear() === currentDay.getUTCFullYear()
        && date.getUTCMonth() === currentDay.getUTCMonth()
        && date.getUTCDate() === currentDay.getUTCDate();
}

const colomboTimeFormatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Colombo',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
});

function formatColomboTime(markedDate) {
    if (!markedDate) {
        return '_';
    }

    const timestamp = typeof markedDate === 'string'
        && !/(?:Z|[+-]\d{2}:?\d{2})$/i.test(markedDate)
        ? `${markedDate.replace(' ', 'T')}Z`
        : markedDate;
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) {
        return '_';
    }

    return colomboTimeFormatter.format(date);
}

prevDayBtn.addEventListener('click', () => {
    viewedDay = new Date(Date.UTC(
        viewedDay.getUTCFullYear(),
        viewedDay.getUTCMonth(),
        viewedDay.getUTCDate() - 1
    ));
    updateDay();
});
nextDayBtn.addEventListener('click', () => {
    if (!isCurrentDay(viewedDay)) {
        viewedDay = new Date(Date.UTC(
            viewedDay.getUTCFullYear(),
            viewedDay.getUTCMonth(),
            viewedDay.getUTCDate() + 1
        ));
        updateDay();
    }
});

async function initializeDashboard() {
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError) {
        throw authError;
    }
    if (!user?.email) {
        throw new Error('User is not authenticated');
    }
    console.log('User is authenticated');
    if (userName) {
        userName.textContent = user.email;
    }
}

async function getOnTimeCount() {
    const { data: onTimeData, error } = await supabase
        .from('attendance')
        .select('attendance_id')
        .eq('status', 'early')
        .eq('attendance_day', toDateOnly(viewedDay));

    if(onTimeData){
        onTimeCount.textContent = onTimeData.length;
    }
    
    if (error) {
        throw error;
    }
}

async function getLateCount() {
    const { data: lateData, error } = await supabase
        .from('attendance')
        .select('attendance_id')
        .eq('status', 'late')
        .eq('attendance_day', toDateOnly(viewedDay));

    if(lateData){
        lateCount.textContent = lateData.length;
    }

    if (error) {
        throw error;
    }
}

async function updateDay() {
    const dateOnly = toDateOnly(viewedDay);
    const label = formatDay(viewedDay);
    dayTitle.textContent = label;
    monthLabels.forEach((element) => {
        element.textContent = label;
    });
    dayHint.style.display = isCurrentDay(viewedDay) ? 'block' : 'none';
    dayHint.textContent = 'You are viewing the current day.';
    nextDayBtn.disabled = isCurrentDay(viewedDay);

    onTimeCount.textContent = '...';
    lateCount.textContent = '...';
    percentage.textContent = '...';
    totalMarked.textContent = 'Total marked: ...';

    try {
        const { data, error } = await supabase
            .from('attendance')
            .select('student_id, status, marked_date')
            .eq('attendance_day', dateOnly)
            .order('marked_date', { ascending: true });

        if (error) {
            throw error;
        }

        const records = data ?? [];
        const onTimeRecords = records.filter((record) => record.status === 'early');
        const lateRecords = records.filter((record) => record.status === 'late');
        const total = records.length;

        onTimeCount.textContent = onTimeRecords.length;
        lateCount.textContent = lateRecords.length;
        percentage.textContent = total > 0
            ? `${((onTimeRecords.length / total) * 100).toFixed(2)}%`
            : '0%';
        totalMarked.textContent = `Total marked: ${total}`;

        chart.innerHTML = `
            <div class="bar-col" title="On time: ${onTimeRecords.length}">
                <span class="bar-value">${onTimeRecords.length}</span>
                <div class="bar" style="height:${total > 0 ? (onTimeRecords.length / total) * 85 : 0}%"></div>
            </div>
            <div class="bar-col" title="Late: ${lateRecords.length}">
                <span class="bar-value red">${lateRecords.length}</span>
                <div class="bar red" style="height:${total > 0 ? (lateRecords.length / total) * 85 : 0}%"></div>
            </div>`;

        await renderAttendanceLists(onTimeRecords, lateRecords);
    } catch (error) {
        console.error('Error fetching attendance for selected day:', error);
        onTimeCount.textContent = '—';
        lateCount.textContent = '—';
        percentage.textContent = '—';
        totalMarked.textContent = 'Total marked: —';
        chart.textContent = 'Attendance unavailable.';
    }
}

async function renderAttendanceLists(onTimeRecords, lateRecords) {
    const studentIds = [...new Set([
        ...onTimeRecords.map((record) => record.student_id),
        ...lateRecords.map((record) => record.student_id)
    ])];

    let studentsById = new Map();
    if (studentIds.length > 0) {
        const { data, error } = await supabase
            .from('students')
            .select('student_id, full_name')
            .in('student_id', studentIds);

        if (error) {
            throw error;
        }
        studentsById = new Map((data ?? []).map((student) => [student.student_id, student.full_name]));
    }

    const renderRows = (records) => records.map((record) => {
        const name = studentsById.get(record.student_id) || record.student_id || 'Unknown student';
        const time = formatColomboTime(record.marked_date);
        return `<div class="table-row" style="justify-content: space-between;display: flex;"><span>${name}</span><span>${time}</span></div>`;
    }).join('');

    onTimeList.innerHTML = renderRows(onTimeRecords) || '<div class="table-row"><span>No records</span><span>—</span></div>';
    lateList.innerHTML = renderRows(lateRecords) || '<div class="table-row" ><span>No records</span><span>—</span></div>';
}

initializeDashboard().catch((error) => {
    console.error('Error initializing admin dashboard:', error);
});
export { currentDay, viewedDay, getViewedDateOnly, formatColomboTime };
updateDay();
