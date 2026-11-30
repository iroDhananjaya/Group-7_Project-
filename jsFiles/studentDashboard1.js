import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

const supabaseUrl = 'https://xewfrarpunfulqldtbwt.supabase.co';
const supabaseKey = 'sb_publishable_xZyC0fLSfLwK2VpRHPugVw_7w8nDKLY';

const supabase = createClient(supabaseUrl, supabaseKey);

const userName = getElementById('userName');

const monthTitle = document.getElementById('monthTitle');
const onTimeCount = document.getElementById('onTime');
const percentage = document.getElementById('percent');
const lateCount = document.getElementById('late');
const totalMarked = document.getElementById('totalMarked');

const today = new Date();
const currentDate = new Date(today.getFullYear(), today.getMonth(), 1);

const prevMonthBtn = document.getElementById('prevMonth');
const nextMonthBtn = document.getElementById('nextMonth');
const monthHint = document.getElementById('monthHint');

prevMonthBtn.addEventListener('click', async () => {
    if (currentDate.getMonth() > 0) {
        currentDate.setMonth(currentDate.getMonth() - 1);
        await renderMonth();
    }
});

nextMonthBtn.addEventListener('click', async () => {
    if (currentDate.getMonth() < 11) {
        currentDate.setMonth(currentDate.getMonth() + 1);
        await renderMonth();
    }
});

async function renderMonth() {
    monthTitle.textContent = currentDate.toLocaleString('default', {
        month: 'long',
        year: 'numeric'
    });

    const [onTime, late, total, weeklyCounts] = await Promise.all([
        getOnTimeAttendanceCount(currentDate),
        getLateAttendanceCount(currentDate),
        getTotalMarkedCount(currentDate),
        getWeeklyAttendanceCounts(currentDate)
    ]);

    onTimeCount.textContent = onTime;
    lateCount.textContent = late;
    totalMarked.textContent = `Total marked: ${total}`;
    percentage.textContent = total > 0
        ? `${((onTime / total) * 100).toFixed(2)}%`
        : '0%';
    drawWeeklyAttendanceChart(weeklyCounts);

    const isCurrentMonth = currentDate.getFullYear() === today.getFullYear()
        && currentDate.getMonth() === today.getMonth();
    monthHint.style.display = isCurrentMonth ? 'block' : 'none';
    monthHint.textContent = isCurrentMonth ? 'You are viewing the current month.' : '';
}

renderMonth();

// get on time attendance count from supabase

async function getOnTimeAttendanceCount(month) {
    const { data, error } = await supabase
        .from('attendance')
        .select('student_id')
        .eq('status', 'early')
        .gte('marked_date', new Date(month.getFullYear(), month.getMonth(), 1).toISOString())
        .lt('marked_date', new Date(month.getFullYear(), month.getMonth() + 1, 1).toISOString());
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
async function getLateAttendanceCount(month) {
    const { data, error } = await supabase
        .from('attendance')
        .select('student_id')
        .eq('status', 'late')
        .gte('marked_date', new Date(month.getFullYear(), month.getMonth(), 1).toISOString())
        .lt('marked_date', new Date(month.getFullYear(), month.getMonth() + 1, 1).toISOString());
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
async function getTotalMarkedCount(month) {
    const { data, error } = await supabase
        .from('attendance')
        .select('student_id')
        .gte('marked_date', new Date(month.getFullYear(), month.getMonth(), 1).toISOString())
        .lt('marked_date', new Date(month.getFullYear(), month.getMonth() + 1, 1).toISOString());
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
// Count on-time attendance across four fixed day ranges in the selected month.
async function getWeeklyAttendanceCounts(month) {
    const counts = Array(4).fill(0);
    const pageSize = 1000;
    const monthStart = new Date(month.getFullYear(), month.getMonth(), 1);
    const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 1);
    let pageStart = 0;

    while (true) {
        const { data, error } = await supabase
            .from('attendance')
            .select('marked_date')
            .eq('status', 'early')
            .gte('marked_date', monthStart.toISOString())
            .lt('marked_date', monthEnd.toISOString())
            .range(pageStart, pageStart + pageSize - 1);

        if (error) {
            console.error('Error fetching weekly attendance counts:', {
                code: error.code,
                message: error.message,
                details: error.details,
                hint: error.hint
            });
            return counts;
        }

        for (const record of data) {
            if (!record.marked_date) {
                continue;
            }

            const day = Number(record.marked_date.slice(8, 10));
            const weekIndex = Math.min(Math.floor((day - 1) / 7), 3);
            counts[weekIndex]++;
        }

        if (data.length < pageSize) {
            break;
        }
        pageStart += pageSize;
    }

    return counts;
}

function drawWeeklyAttendanceChart(weeklyCounts) {
    const chart = document.getElementById('chart');
    const maxCount = Math.max(...weeklyCounts, 1);

    chart.innerHTML = weeklyCounts.map((count, index) => {
        const height = count === 0 ? 0 : Math.max((count / maxCount) * 85, 5);
        return `
            <div class="bar-col" title="Week ${index + 1}: ${count} on time">
                <span class="bar-value">${count}</span>
                <div class="bar" style="height:${height}%"></div>
            </div>
        `;
    }).join('');
}