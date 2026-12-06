import { supabase } from './supabaseClient.js';

const loginForm = document.getElementById('studentLoginForm');
const emailInput = document.getElementById('Studentemail');
const passwordInput = document.getElementById('Studentpassword');
const errorElement = document.getElementById('studentLoginError');

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorElement.hidden = true;

    try {
        const { error } = await supabase.auth.signInWithPassword({
            email: emailInput.value.trim(),
            password: passwordInput.value
        });

        if (error) {
            console.error('Error signing in:', error.message);
            errorElement.textContent = `Unable to sign in: ${error.message}`;
            errorElement.hidden = false;
            return;
        }

        window.location.assign('/Group-7_Project-/htmlFiles/studentDashboard.html');
    } catch (error) {
        console.error('Error signing in:', error);
        errorElement.textContent = `Unable to sign in: ${error instanceof Error ? error.message : String(error)}`;
        errorElement.hidden = false;
    }
});