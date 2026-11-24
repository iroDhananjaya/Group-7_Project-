import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

const supabaseUrl = 'https://xewfrarpunfulqldtbwt.supabase.co';
const supabaseKey = 'sb_publishable_xZyC0fLSfLwK2VpRHPugVw_7w8nDKLY';

const supabase = createClient(supabaseUrl, supabaseKey);

const monthTitle = document.getElementById('monthTitle');
const onTimeCount = document.getElementById('onTime');
const percentage = document.getElementById('percent');
const lateCount = document.getElementById('late');
const totalMarked = document.getElementById('totalMarked');

const currentDate = new Date();
let currentMonth = currentDate.getMonth();

const prevMonthBtn = document.getElementById('prevMonth');
const nextMonthBtn = document.getElementById('nextMonth');
const monthHint = document.getElementById('monthHint');

prevMonthBtn.addEventListener('click', () => {
    if (currentMonth === 0) {
    }else {
        currentMonth--;
    }
    currentDate.setMonth(currentMonth);
    monthTitle.textContent = currentDate.toLocaleString('default', { month: 'long' });
    if (currentMonth === new Date().getMonth()) {
        monthHint.style.display = "block";
        monthHint.textContent = "You are viewing the current month.";
    }
});

nextMonthBtn.addEventListener('click', () => {
    if (currentMonth === 11) {
    } else {
        currentMonth++;
    }
    currentDate.setMonth(currentMonth);
    monthTitle.textContent = currentDate.toLocaleString('default', { month: 'long' });
});



monthTitle.textContent = currentDate.toLocaleString('default', { month: 'long' });

// get on time attendance count from supabase

async function getOnTimeAttendanceCount() {
    const { data, error } = await supabase
        .from('attendance')
        .select('student_id')
        .eq('status', 'early')
        .gte('marked_date', new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).toISOString())
        .lt('created_at', new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1).toISOString());
    if (error) {
        console.error('Error fetching on-time attendance count:', {
            code: error.code,
            message: error.message,
            details: error.details,
            hint: error.hint
        });
        return 0;
    }
    return data.length;
}
// get late attendance count from supabase
async function getLateAttendanceCount() {
    const { data, error } = await supabase
        .from('attendance')
        .select('student_id')
        .eq('status', 'late')
        .gte('marked_date', new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).toISOString())
        .lt('created_at', new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1).toISOString());
    if (error) {
        console.error('Error fetching late attendance count:', {
            code: error.code,
            message: error.message,
            details: error.details,
            hint: error.hint
        });
        return 0;
    }
    return data.length;
}
// get total marked attendance count from supabase
async function getTotalMarkedCount() {
    const { data, error } = await supabase
        .from('attendance')
        .select('student_id')
        .gte('marked_date', new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).toISOString())
        .lt('created_at', new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1).toISOString());
    if (error) {
        console.error('Error fetching total marked count:', {
            code: error.code,
            message: error.message,
            details: error.details,
            hint: error.hint
        });
        return 0;
    }
    return data.length;
}

onTimeCount.textContent = await getOnTimeAttendanceCount();
lateCount.textContent = await getLateAttendanceCount();
totalMarked.textContent = await getTotalMarkedCount();
percentage.textContent = (await getTotalMarkedCount()) > 0 ? ((await getOnTimeAttendanceCount() / await getTotalMarkedCount()) * 100).toFixed(2) + '%' : '0%';