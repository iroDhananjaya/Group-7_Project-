import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

const supabaseUrl = 'https://zsohsrhafzxmuvmskjur.supabase.co';
const supabaseKey = 'sb_publishable_kbbXpLuqRtGWZpQGeuWTMw_WLz8kejC';

const supabase = createClient(supabaseUrl, supabaseKey);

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