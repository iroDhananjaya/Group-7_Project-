import { supabase } from './supabaseClient.js';

const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const resultElement = document.getElementById('result');
const menuBtn = document.getElementById('menuBtn');
const closeMenuBtn = document.getElementById('closeMenuBtn');
const menuSectionContainer = document.getElementById('menuSectionContainer');

let scanner = null;
let isMarkingAttendance = false;
let lastNoQrLogAt = 0;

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

async function startScanner() {
    if (scanner || isMarkingAttendance) {
        return;
    }

    if (!window.isSecureContext) {
        resultElement.textContent = 'Camera access requires HTTPS or localhost.';
        return;
    }

    if (typeof Html5Qrcode === 'undefined') {
        resultElement.textContent = 'The QR scanner library did not load. Check your connection and reload.';
        return;
    }

    if (typeof Html5QrcodeSupportedFormats === 'undefined') {
        resultElement.textContent = 'The QR scanner library did not load correctly. Reload the page and try again.';
        return;
    }

    startBtn.disabled = true;
    resultElement.textContent = 'Requesting camera access...';

    try {
        const cameras = await Html5Qrcode.getCameras();
        if (!cameras.length) {
            throw new Error('No cameras were found on this device.');
        }

        const camera = cameras.find(({ label }) => /back|rear|environment/i.test(label)) || cameras[0];
        scanner = new Html5Qrcode('reader', {
            formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE]
        });
        await scanner.start(
            camera.id,
            {
                fps: 15,
                qrbox: (viewfinderWidth, viewfinderHeight) => {
                    const size = Math.floor(Math.min(viewfinderWidth, viewfinderHeight) * 0.8);
                    return { width: size, height: size };
                }
            },
            markAttendance,
            (scanError) => {
                if (!isMarkingAttendance) {
                    resultElement.textContent = 'Scanning... keep a clear QR code centered in the frame.';
                    const now = Date.now();
                    if (now - lastNoQrLogAt >= 5000) {
                        console.info('Scanner is active but has not decoded a QR code yet:', scanError);
                        lastNoQrLogAt = now;
                    }
                }
            }
        );
        console.info('QR scanner started on camera:', camera.label || camera.id);
        resultElement.textContent = 'Camera is active. Center a QR code in the frame.';
    } catch (error) {
        scanner = null;
        console.error('Unable to start QR scanner:', error);
        const details = error instanceof Error ? error.message : String(error);
        resultElement.textContent = `Unable to start the camera: ${details}`;
    } finally {
        if (!isMarkingAttendance) {
            startBtn.disabled = false;
        }
    }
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
