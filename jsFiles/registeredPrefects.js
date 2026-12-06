import { supabase } from './supabaseClient.js';

async function getRegisteredPrefects() {
    const { data, error } = await supabase
        .from('students')
        .select('student_id, full_name, index_number')
        .eq('is_active', true)
        .order('full_name', { ascending: true });

    if (error) {
        throw error;
    }

    return data ?? [];
}

const prefectList = document.getElementById('report-list');
const statusElement = document.getElementById('registeredPrefectsStatus');
const menuBtn = document.getElementById('menuBtn');
const closeMenuBtn = document.getElementById('closeMenuBtn');
const menuSectionContainer = document.getElementById('menuSectionContainer');

menuBtn?.addEventListener('click', () => {
    menuSectionContainer.style.display = 'block';
});

closeMenuBtn?.addEventListener('click', () => {
    menuSectionContainer.style.display = 'none';
});

async function requireAdmin() {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) {
        throw sessionError;
    }

    if (!session) {
        window.location.assign('adminLogin.html');
        return false;
    }

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) {
        throw userError;
    }

    if (!user) {
        window.location.assign('adminLogin.html');
        return false;
    }

    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();

    if (profileError) {
        throw profileError;
    }

    if (profile?.role !== 'admin') {
        await supabase.auth.signOut();
        window.location.assign('adminLogin.html');
        return false;
    }

    return true;
}

async function renderRegisteredPrefects() {
    try {
        if (!(await requireAdmin())) {
            return;
        }

        const prefects = await getRegisteredPrefects();
        prefectList.replaceChildren();

        if (prefects.length === 0) {
            statusElement.textContent = 'No registered prefects found.';
            return;
        }

        statusElement.textContent = '';
        for (const prefect of prefects) {
            const listItem = document.createElement('div');
            const removeButton = document.createElement('button');
            removeButton.textContent = 'Remove';
            removeButton.className = 'remove-button';
            removeButton.type = 'button';
            removeButton.addEventListener('click', () => deactivatePrefect(prefect, listItem, removeButton));

            listItem.className = 'report';
            listItem.textContent = `${prefect.full_name || 'Name unavailable'} (${prefect.index_number || 'No index number'})`;
            listItem.appendChild(removeButton);
            prefectList.appendChild(listItem);
        }
    } catch (error) {
        console.error('Error fetching registered prefects:', error);
        statusElement.textContent = error?.code === '42501'
            ? 'Unable to load prefects: apply the students_read_all_admin migration and verify your admin account.'
            : 'Unable to load registered prefects. Check your connection and database permissions.';
    }
}

async function deactivatePrefect(prefect, listItem, removeButton) {
    const name = prefect.full_name || prefect.index_number || 'this prefect';
    if (!window.confirm(`Remove ${name} from active prefects? Attendance history will be preserved.`)) {
        return;
    }

    removeButton.disabled = true;
    try {
        const { data, error } = await supabase
            .from('students')
            .update({ is_active: false })
            .eq('student_id', prefect.student_id)
            .eq('is_active', true)
            .select('student_id');

        if (error) {
            throw error;
        }

        if (!data?.length) {
            throw new Error('No student record was removed. Check your admin permissions and try again.');
        }

        listItem.remove();
        statusElement.textContent = `${name} was removed from active prefects. Attendance history was preserved.`;
    } catch (error) {
        console.error('Error deactivating prefect:', error);
        window.alert(`Failed to remove prefect: ${error instanceof Error ? error.message : String(error)}`);
        removeButton.disabled = false;
    }
}

if (prefectList && statusElement) {
    renderRegisteredPrefects();
} else {
    console.error('Registered prefect list elements are missing from the page.');
}