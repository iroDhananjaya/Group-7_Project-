import { supabase } from './supabaseClient.js';

const signOutButton = document.getElementById('signOut');
const switchRolesButton = document.getElementById('switchRoles');

signOutButton.addEventListener('click', async () => {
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
});

switchRolesButton.addEventListener('click', () => {
    // Redirect to the login page or perform other actions for switching roles
    window.location.href = '/Group-7_Project-/index.html'; // Redirect to login page
});