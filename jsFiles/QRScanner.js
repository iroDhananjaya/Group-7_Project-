const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const resultElement = document.getElementById('result');

let scanner = null;

startBtn.addEventListener('click', startScanner);
stopBtn.addEventListener('click', stopScanner);

function startScanner() {
    scanner = new Html5Qrcode('reader');
    scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: 250 },
        (decodedText) => {
            console.log('Scanned output:', decodedText);
            resultElement.textContent = `Result: ${decodedText}`;
            stopScanner();
        },
        () => {}
    ).catch((error) => {
        console.error('Unable to start QR scanner:', error);
    });
}

function stopScanner() {
    if (scanner) {
        const activeScanner = scanner;
        activeScanner.stop().then(() => {
            activeScanner.clear();
            if (scanner === activeScanner) {
                scanner = null;
            }
        }).catch((error) => {
            console.error('Unable to stop QR scanner:', error);
        });
    }
}
