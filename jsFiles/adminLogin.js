import { supabase } from './supabaseClient.js';

const loginForm = document.getElementById('adminLoginForm');
const emailInput = document.getElementById('Adminusername');
const passwordInput = document.getElementById('Adminpassword');
const errorElement = document.getElementById('loginError');

function getErrorMessage(error) {
    if (error instanceof Error) {
        return error.message;
    }

    if (typeof error === 'object' && error !== null) {
        if (typeof error.message === 'string') {
            return error.message;
        }

        try {
            return JSON.stringify(error);
        } catch {
            return String(error);
        }
    }

    return String(error);
}

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorElement.hidden = true;

    let data;
    let error;
    try {
        ({ data, error } = await supabase.auth.signInWithPassword({
            email: emailInput.value.trim(),
            password: passwordInput.value
        }));
    } catch (requestError) {
        errorElement.textContent = `Unable to sign in: ${getErrorMessage(requestError)}`;
        errorElement.hidden = false;
        return;
    }

    if (error) {
        errorElement.textContent = `Unable to sign in: ${error.message}`;
        errorElement.hidden = false;
        return;
    }

    let profile;
    let profileError;
    try {
        ({ data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', data.user.id)
            .maybeSingle());
    } catch (requestError) {
        profileError = requestError;
    }

    if (profileError || profile?.role !== 'admin') {
        try {
            const { error: signOutError } = await supabase.auth.signOut();
            if (signOutError) {
                console.error('Unable to sign out unauthorized account:', signOutError);
            }
        } catch (signOutError) {
            console.error('Unable to sign out unauthorized account:', signOutError);
        }
        let message;
        if (profileError?.code === '42501') {
            message = 'Unable to verify admin access: database permission denied. Apply the profiles RLS migration.';
        } else if (profileError) {
            message = `Unable to verify admin access: ${getErrorMessage(profileError)}`;
        } else {
            message = 'This account is not authorized to mark attendance.';
        }
        console.error('Unable to verify admin access:', profileError);
        errorElement.textContent = message;
        errorElement.hidden = false;
        return;
    }

    window.location.assign('adminDashboard.html');
});
