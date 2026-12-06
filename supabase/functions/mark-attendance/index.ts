import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
    return new Response(JSON.stringify(body), {
        status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
}

Deno.serve(async (request) => {
    if (request.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    if (request.method !== 'POST') {
        return jsonResponse({ error: 'Method not allowed.' }, 405);
    }

    const authorization = request.headers.get('Authorization');
    const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
    if (!token) {
        return jsonResponse({ error: 'Authentication is required.' }, 401);
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const publishableKey = Deno.env.get('SUPABASE_ANON_KEY');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!supabaseUrl || !publishableKey || !serviceRoleKey) {
        console.error('Supabase function environment variables are missing.');
        return jsonResponse({ error: 'Attendance service is not configured.' }, 500);
    }

    const authClient = createClient(supabaseUrl, publishableKey);
    const { data: authData, error: authError } = await authClient.auth.getUser(token);
    if (authError || !authData.user) {
        return jsonResponse({ error: 'Only authorized admins can mark attendance.' }, 403);
    }

    const userClient = createClient(supabaseUrl, publishableKey, {
        global: { headers: { Authorization: `Bearer ${token}` } },
        auth: { autoRefreshToken: false, persistSession: false }
    });
    const { data: profile, error: profileError } = await userClient
        .from('profiles')
        .select('role')
        .eq('id', authData.user.id)
        .maybeSingle();

    if (profileError) {
        console.error('Unable to verify attendance authorization:', profileError);
        return jsonResponse({ error: 'Unable to verify admin access.' }, 500);
    }

    if (profile?.role !== 'admin') {
        return jsonResponse({ error: 'Only authorized admins can mark attendance.' }, 403);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
        auth: { autoRefreshToken: false, persistSession: false }
    });

    let studentId: string;
    try {
        const body = await request.json();
        studentId = typeof body.student_id === 'string' || typeof body.student_id === 'number'
            ? String(body.student_id).trim()
            : '';
    } catch {
        return jsonResponse({ error: 'A valid student_id is required.' }, 400);
    }

    if (!studentId || studentId.length > 128) {
        return jsonResponse({ error: 'A valid student_id is required.' }, 400);
    }

    const { data: student, error: studentError } = await adminClient
        .from('students')
        .select('is_active')
        .eq('student_id', studentId)
        .maybeSingle();

    if (studentError) {
        console.error('Unable to verify prefect status:', studentError);
        return jsonResponse({ error: 'Unable to verify prefect status.' }, 500);
    }

    if (!student || !student.is_active) {
        return jsonResponse({ error: 'This prefect is no longer active.' }, 403);
    }

    const now = new Date();
    const localParts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Colombo',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
    }).formatToParts(now).reduce<Record<string, string>>((parts, part) => {
        parts[part.type] = part.value;
        return parts;
    }, {});

    const attendanceDay = `${localParts.year}-${localParts.month}-${localParts.day}`;
    const minutesAfterMidnight = Number(localParts.hour) * 60 + Number(localParts.minute);
    const status = minutesAfterMidnight < 7 * 60 ? 'early' : 'late';

    const { data: existing, error: lookupError } = await adminClient
        .from('attendance')
        .select('status')
        .eq('student_id', studentId)
        .eq('attendance_day', attendanceDay)
        .maybeSingle();

    if (lookupError) {
        console.error('Unable to check for existing attendance:', lookupError);
        return jsonResponse({ error: 'Unable to check existing attendance.' }, 500);
    }

    if (existing) {
        return jsonResponse({
            already_marked: true,
            status: existing.status,
            attendance_day: attendanceDay
        });
    }

    const { error: insertError } = await adminClient
        .from('attendance')
        .insert({
            student_id: studentId,
            marked_date: now.toISOString(),
            attendance_day: attendanceDay,
            status
        });

    if (insertError?.code === '23505') {
        const { data: existingAttendance, error: existingError } = await adminClient
            .from('attendance')
            .select('status')
            .eq('student_id', studentId)
            .eq('attendance_day', attendanceDay)
            .maybeSingle();

        if (existingError) {
            console.error('Unable to fetch duplicate attendance:', existingError);
            return jsonResponse({ error: 'Attendance already exists, but its status could not be loaded.' }, 500);
        }

        return jsonResponse({
            already_marked: true,
            status: existingAttendance?.status ?? status,
            attendance_day: attendanceDay
        });
    }

    if (insertError) {
        console.error('Unable to insert attendance:', insertError);
        return jsonResponse({ error: 'Unable to save attendance.' }, 500);
    }

    return jsonResponse({
        already_marked: false,
        student_id: studentId,
        status,
        attendance_day: attendanceDay
    });
});
