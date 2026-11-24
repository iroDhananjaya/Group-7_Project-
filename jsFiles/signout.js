import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

const supabaseUrl = 'https://zsohsrhafzxmuvmskjur.supabase.co';
const supabaseKey = 'sb_publishable_kbbXpLuqRtGWZpQGeuWTMw_WLz8kejC';

const supabase = createClient(supabaseUrl, supabaseKey);

const signOutButton = document.getElementById('signOut');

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
        window.location.href = '/Group-7_Project-/htmlFiles/login.html';
    }
});
