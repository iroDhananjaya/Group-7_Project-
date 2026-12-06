import { supabase } from './supabaseClient.js';

const signOutButtons = document.querySelectorAll('[id="signOut"]');
const switchRolesButtons = new Set(
    Array.from(document.querySelectorAll('[id="switchRoles"]'))
        .map((element) => element.closest('button, a') || element)
);

async function signOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
        console.error('Error signing out:', error.message);
        window.alert('Error signing out: ' + error.message);
        alert('Error signing out: ' + error.message);
    } else {
        console.log('Signed out successfully');
        window.alert('Signed out successfully!');
        alert('Signed out successfully!');
        // Redirect to the login page or perform other actions after successful sign-out
        window.location.href = '/Group-7_Project-/index.html'; // Redirect to student login page
    }
}

function switchRoles() {
    // Redirect to the login page or perform other actions for switching roles
    window.location.href = '/Group-7_Project-/index.html'; // Redirect to login page
}

signOutButtons.forEach((button) => {
    button.addEventListener('click', signOut);
});

switchRolesButtons.forEach((button) => {
    button.addEventListener('click', switchRoles);
});