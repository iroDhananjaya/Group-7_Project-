import { supabase } from './supabaseClient.js';

const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const resultElement = document.getElementById('result');
const menuBtn = document.getElementById('menuBtn');
const closeMenuBtn = document.getElementById('closeMenuBtn');
const menuSectionContainer = document.getElementById('menuSectionContainer');

let scanner = null;
let isMarkingAttendance = false;

menuBtn.addEventListener('click', () => {
    menuSectionContainer.style.display = 'block';
});

closeMenuBtn.addEventListener('click', () => {
    menuSectionContainer.style.display = 'none';
});

startBtn.disabled = true;
startBtn.addEventListener('click', startScanner);
stopBtn.addEventListener('click', () => {
    stopScanner().catch((error) => {
        console.error('Unable to stop QR scanner:', error);
    });
});

initializeScannerAccess().catch((error) => {
    console.error('Unable to initialize scanner access:', error);
    window.location.replace('adminLogin.html');
});

async function initializeScannerAccess() {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
        if (error) {
            console.error('Unable to verify scanner access:', error);
        }
        window.location.replace('adminLogin.html');
        return;
    }

    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .maybeSingle();

    if (profileError || profile?.role !== 'admin') {
        if (profileError) {
            console.error('Unable to verify scanner access:', profileError);
        }
        window.location.replace('adminLogin.html');
        return;
    }

    startBtn.disabled = false;
}

function startScanner() {
    if (scanner || isMarkingAttendance) {
        return;
    }

    scanner = new Html5Qrcode('reader');
    scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: 250 },
        markAttendance,
        () => {}
    ).catch((error) => {
        scanner = null;
        console.error('Unable to start QR scanner:', error);
        resultElement.textContent = 'Unable to start the camera. Check camera permissions and try again.';
    });
}

async function markAttendance(studentId) {
    if (isMarkingAttendance) {
        return;
    }

    console.log('Scanned output:', studentId);
    isMarkingAttendance = true;
    startBtn.disabled = true;
    resultElement.textContent = 'Saving attendance...';

    try {
        await stopScanner();

        const { data, error } = await supabase.functions.invoke('mark-attendance', {
            body: { student_id: studentId }
        });

        if (error) {
            throw error;
        }

        resultElement.textContent = data.already_marked
            ? `Already marked ${data.status} for ${data.attendance_day}.`
            : `Attendance marked ${data.status} for ${data.attendance_day}.`;
    } catch (error) {
        console.error('Unable to mark attendance:', error);
        const response = error && typeof error === 'object' && 'context' in error
            ? error.context
            : null;
        if (response instanceof Response) {
            const details = await response.clone().text();
            console.error(`Edge Function response (${response.status}):`, details);
            resultElement.textContent = `Attendance was not saved (${response.status}): ${details}`;
        } else {
            resultElement.textContent = 'Attendance was not saved. Check the console for details.';
        }
    } finally {
        isMarkingAttendance = false;
        startBtn.disabled = false;
    }
}

async function stopScanner() {
    if (!scanner) {
        return;
    }

    const activeScanner = scanner;
    await activeScanner.stop();
    activeScanner.clear();
    if (scanner === activeScanner) {
        scanner = null;
    }
}
