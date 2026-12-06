import { supabase } from './supabaseClient.js';

const signOutButtons = document.querySelectorAll('[id="signOut"], [id="mobileSignOut"]');
const switchRolesButtons = new Set(
    Array.from(document.querySelectorAll('[id="switchRoles"]'))
        .map((element) => element.closest('button, a') || element)
);
const signOutConfirmation = document.querySelector('.signOutConfirmation');
const confirmSignOut = document.getElementById('confirmSignOut');
const cancelSignOut = document.getElementById('cancelSignOut');
let lastSignOutButton;

async function signOut() {
    confirmSignOut.disabled = true;
    try {
        const { error } = await supabase.auth.signOut();
        if (error) {
            throw error;
        }

        window.location.href = '/Group-7_Project-/index.html';
    } catch (error) {
        console.error('Error signing out:', error);
        window.alert(`Unable to sign out: ${error instanceof Error ? error.message : String(error)}`);
        confirmSignOut.disabled = false;
    }
}

function switchRoles() {
    // Redirect to the login page or perform other actions for switching roles
    window.location.href = '/Group-7_Project-/index.html'; // Redirect to login page
}
if (signOutConfirmation && confirmSignOut && cancelSignOut) {
    confirmSignOut.type = 'button';
    cancelSignOut.type = 'button';

    confirmSignOut.addEventListener('click', signOut);
    cancelSignOut.addEventListener('click', () => {
        signOutConfirmation.style.display = 'none';
        confirmSignOut.disabled = false;
        lastSignOutButton?.focus();
    });

    signOutButtons.forEach((button) => {
        button.addEventListener('click', (event) => {
            event.preventDefault();
            lastSignOutButton = button;
            signOutConfirmation.style.display = 'block';
            confirmSignOut.focus();
        });
    });
} else if (signOutButtons.length > 0) {
    console.error('Sign-out confirmation modal is missing required controls.');
}

switchRolesButtons.forEach((button) => {
    button.addEventListener('click', switchRoles);
});