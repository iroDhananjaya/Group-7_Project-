const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const signInButton = document.getElementById('signInBtn');

signInButton.addEventListener('click', async () => {

    const emailValue = emailInput.value.trim();
    const passwordValue = passwordInput.value.trim();

    const { data, error } = await supabase.auth.signInWithEmailAndPassword(emailValue, passwordValue);

    if (error) {
        console.error('Error signing in:', error.message);
        alert('Error signing in: ' + error.message);
    }
    else {
        console.log('Signed in successfully:', data);
        alert('Signed in successfully!');
        // Redirect to another page or perform other actions after successful sign-in
    }
});