import { supabase } from './supabaseClient.js';

const list = document.getElementById("report-list");
const menuBtn = document.getElementById("menuBtn");
const closeMenuBtn = document.getElementById("closeMenuBtn");
const menuSectionContainer = document.getElementById("menuSectionContainer");

menuBtn.addEventListener("click", () => {
  menuSectionContainer.style.display = "block";
});

closeMenuBtn.addEventListener("click", () => {
  menuSectionContainer.style.display = "none";
});

function renderReports(items) {
  list.innerHTML = "";

  if (!items.length) {
    list.innerHTML = '<li class="empty">No sign-in complaints yet.</li>';
    return;
  }

  items.forEach(({ name, message, indexNumber }) => {
    const li = document.createElement("li");
    li.className = "report";

    console.log("Rendering report:", { name, message, indexNumber });

    const text = document.createElement("div");
    const n = document.createElement("div");
    n.className = "report-name";
    n.textContent = name;
    const m = document.createElement("div");
    m.className = "report-msg";
    m.textContent = message;
    text.append(n, m);



    const indexBadge = document.createElement("span");
    indexBadge.className = "report-index";
    indexBadge.textContent = indexNumber;

    li.append(text, indexBadge);
    list.appendChild(li);
  });
}

async function loadReports() {
  try {
    const { data, error } = await supabase
      .from('studentReports')
      .select('full_name,index_number,description');

    if (error) {
      throw error;
    }

    renderReports(data.map((report) => ({
      name: report.full_name,
      message: report.description,
      indexNumber: report.index_number,
    })));
  } catch (error) {
    console.error('Error fetching reports:', error.message, {
      code: error.code,
      details: error.details,
      hint: error.hint,
    });
    list.innerHTML = '<li class="empty">Unable to load reports. Check the browser console for details.</li>';
  }
}

loadReports();
