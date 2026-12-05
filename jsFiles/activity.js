// Sample data — replace with a fetch() to your backend.
const reports = [
  { name: "Dhananjaya", message: "I have faced, login issue recently",  id: "P-0001" },
  { name: "Student-1",  message: "I can't mark the attendance",         id: "P-0002" },
  { name: "Student-2",  message: "My attendance percentage didn't visible", id: "P-0002" }
];

const list = document.getElementById("report-list");

function renderReports(items) {
  list.innerHTML = "";

  if (!items.length) {
    list.innerHTML = '<li class="empty">No sign-in complaints yet.</li>';
    return;
  }

  items.forEach(({ name, message, id }) => {
    const li = document.createElement("li");
    li.className = "report";

    const text = document.createElement("div");
    const n = document.createElement("div");
    n.className = "report-name";
    n.textContent = name;
    const m = document.createElement("div");
    m.className = "report-msg";
    m.textContent = message;
    text.append(n, m);

    const badge = document.createElement("span");
    badge.className = "report-id";
    badge.textContent = id;

    li.append(text, badge);
    list.appendChild(li);
  });
}

renderReports(reports);

// Navbar: highlight the clicked link
/*document.querySelectorAll(".nav-links a").forEach(link => {
  link.addEventListener("click", e => {
    e.preventDefault();
    document.querySelectorAll(".nav-links a").forEach(a => {
      a.classList.remove("active");
      a.removeAttribute("aria-current");
    });
    link.classList.add("active");
    link.setAttribute("aria-current", "page");
  });
});*/
