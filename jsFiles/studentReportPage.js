const reportForm = document.getElementById('studentReportForm');
const reportStatus = document.getElementById('reportStatus');

const menuBtn = document.getElementById('menuBtn');
const closeMenuBtn = document.getElementById('closeMenuBtn');
const menuSectionContainer = document.getElementById('menuSectionContainer');
const mobileSignOut = document.getElementById('mobileSignOut');
const signOutButton = document.getElementById('signOut');

function closeMenu() {
    menuSectionContainer.style.display = 'none';
    menuSectionContainer.setAttribute('aria-hidden', 'true');
    menuBtn.setAttribute('aria-expanded', 'false');
}

menuBtn.addEventListener('click', () => {
    menuSectionContainer.style.display = 'block';
    menuSectionContainer.setAttribute('aria-hidden', 'false');
    menuBtn.setAttribute('aria-expanded', 'true');
});

closeMenuBtn.addEventListener('click', closeMenu);
menuSectionContainer.addEventListener('click', (event) => {
    if (event.target === menuSectionContainer) {
        closeMenu();
    }
});
mobileSignOut.addEventListener('click', () => signOutButton.click());
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        closeMenu();
    }
});

reportForm.addEventListener('submit', (event) => {
    event.preventDefault();

    reportStatus.textContent = 'Your report was not sent because report submission is not configured yet.';
});
