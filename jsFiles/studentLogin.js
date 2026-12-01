import { supabase } from './supabaseClient.js';

const StudentemailInput = document.getElementById('Studentemail');
const StudentpasswordInput = document.getElementById('Studentpassword');
const signInButton = document.getElementById('signInBtn');



signInButton.addEventListener('click', async () => {

    const StudentemailValue = StudentemailInput.value.trim();
    const StudentpasswordValue = StudentpasswordInput.value;

    const { data, error } = await supabase.auth.signInWithPassword({
        email: StudentemailValue,
        password: StudentpasswordValue
    });

    if (error) {
        console.error('Error signing in:', error.message);
        alert('Error signing in: ' + error.message);
    }
    else {
        console.log('Signed in successfully:', data);
        alert('Signed in successfully!');
        // Redirect to another page or perform other actions after successful sign-in
        window.location.href = '/Group-7_Project-/htmlFiles/studentDashboard.html'; // Redirect to student dashboard
    }
});