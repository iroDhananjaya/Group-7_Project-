import { supabase } from './supabaseClient.js';

const menuBtn = document.getElementById('menuBtn');
const closeMenuBtn = document.getElementById('closeMenuBtn');
const menuSectionContainer = document.getElementById('menuSectionContainer');
const prefectForm = document.querySelector('.form-card');
const submitButton = prefectForm.querySelector('.submit-btn');
const prefectSaveDialogue = document.querySelector('.prefectSaveDialogue');
const okBtn = document.getElementById('okBtn');

menuBtn.addEventListener('click', () => {
    menuSectionContainer.style.display = 'block';
});

closeMenuBtn.addEventListener('click', () => {
    menuSectionContainer.style.display = 'none';
});

okBtn.addEventListener('click', () => {
    prefectSaveDialogue.style.display = 'none';
});

prefectForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    submitButton.disabled = true;

    const prefectId = document.getElementById('prefectId').value.trim();
    const name = document.getElementById('name').value.trim();
    const index = document.getElementById('index').value.trim();
    const email = document.getElementById('email').value.trim();

    try {
        const { error } = await supabase
            .from('students')
            .insert({
                student_id: Number(prefectId),
                full_name: name,
                index_number: index,
                created_at: new Date().toISOString(),
                email,
                is_active: true
            });

        if (error) {
            throw error;
        }

        prefectSaveDialogue.style.display = 'block';
        //window.alert('Prefect registered successfully.');
        prefectForm.reset();
    } catch (error) {
        console.error('Error registering prefect:', error);
        window.alert(`Unable to register prefect: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
        submitButton.disabled = false;
    }
});