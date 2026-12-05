import { supabase } from './supabaseClient.js';
import { formatColomboTime, getViewedDateOnly } from './adminDashboard.js';

const downloadBtn = document.getElementById('downloadBtn');

function csvCell(value) {
    const text = value == null ? '' : String(value);
    return `"${text.replace(/"/g, '""')}"`;
}

downloadBtn.addEventListener('click', async () => {
    const originalText = downloadBtn.textContent;
    downloadBtn.disabled = true;
    downloadBtn.textContent = 'Preparing report...';

    try {
        const reportDate = getViewedDateOnly();
        const { data, error } = await supabase
            .from('attendance')
            .select('student_id, status, marked_date, attendance_day')
            .eq('attendance_day', reportDate)
            .order('marked_date', { ascending: true });

        if (error) {
            throw error;
        }

        const records = data ?? [];
        const studentIds = [...new Set(records.map((record) => record.student_id))];
        let studentsById = new Map();

        if (studentIds.length > 0) {
            const { data: students, error: studentsError } = await supabase
                .from('students')
                .select('student_id, full_name')
                .in('student_id', studentIds);

            if (studentsError) {
                throw studentsError;
            }

            studentsById = new Map(
                (students ?? []).map((student) => [student.student_id, student.full_name])
            );
        }

        const rows = [
            ['Attendance date', 'Student ID', 'Student name', 'Status', 'Check-in time'],
            ...records.map((record) => [
                record.attendance_day,
                record.student_id,
                studentsById.get(record.student_id) || '',
                record.status,
                formatColomboTime(record.marked_date)
            ])
        ];
        const csv = `\uFEFF${rows.map((row) => row.map(csvCell).join(',')).join('\r\n')}`;
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `attendance-${reportDate}.csv`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch (error) {
        console.error('Error fetching attendance data:', error);
        window.alert('Unable to download the attendance report. Please try again.');
    } finally {
        downloadBtn.disabled = false;
        downloadBtn.textContent = originalText;
    }
});