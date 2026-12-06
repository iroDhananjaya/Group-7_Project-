// Example attendance data
let attendanceData = {
    "2026-09": {
        workingDays: 20,
        records: [
            { week: 1, status: "onTime" },
            { week: 1, status: "onTime" },
            { week: 1, status: "onTime" },
            { week: 1, status: "onTime" },
            { week: 2, status: "onTime" },
            { week: 2, status: "onTime" },
            { week: 2, status: "onTime" },
            { week: 2, status: "onTime" },
            { week: 3, status: "onTime" },
            { week: 3, status: "onTime" },
            { week: 3, status: "onTime" },
            { week: 3, status: "onTime" },
            { week: 3, status: "onTime" },
            { week: 4, status: "onTime" },
            { week: 4, status: "onTime" },
            { week: 4, status: "onTime" },
            { week: 4, status: "onTime" },
            { week: 3, status: "late" }
        ]
    },

    "2026-10": {
        workingDays: 20,
        records: [
            { week: 1, status: "onTime" },
            { week: 1, status: "onTime" },
            { week: 1, status: "onTime" },
            { week: 1, status: "onTime" },
            { week: 1, status: "onTime" },
            { week: 2, status: "onTime" },
            { week: 2, status: "onTime" },
            { week: 2, status: "onTime" },
            { week: 2, status: "onTime" },
            { week: 3, status: "onTime" },
            { week: 3, status: "onTime" },
            { week: 3, status: "onTime" },
            { week: 4, status: "onTime" },
            { week: 4, status: "onTime" },
            { week: 4, status: "onTime" },
            { week: 4, status: "onTime" },
            { week: 2, status: "late" },
            { week: 4, status: "late" }
        ]
    },

    "2026-11": {
        workingDays: 20,
        records: [
            { week: 1, status: "onTime" },
            { week: 1, status: "onTime" },
            { week: 1, status: "onTime" },
            { week: 1, status: "onTime" },
            { week: 1, status: "onTime" },
            { week: 2, status: "onTime" },
            { week: 2, status: "onTime" },
            { week: 2, status: "onTime" },
            { week: 2, status: "onTime" },
            { week: 3, status: "onTime" },
            { week: 3, status: "onTime" },
            { week: 3, status: "onTime" },
            { week: 2, status: "late" }
        ]
    }
};

// Set the allowed months
const FIRST_MONTH = new Date(2026, 0, 1);

const CURRENT_MONTH = new Date();
CURRENT_MONTH.setDate(1);

// Default to October 2026 if within allowed range so sample data shows on load
const OCT_2026 = new Date(2026, 9, 1);
let viewing =
    OCT_2026 >= FIRST_MONTH && OCT_2026 <= CURRENT_MONTH
        ? OCT_2026
        : new Date(CURRENT_MONTH);

const WEEKLY_TARGET = 5;

// Convert date into year-month format
function monthKey(date) {
    let year = date.getFullYear();
    let month = date.getMonth() + 1;

    if (month < 10) {
        month = "0" + month;
    }

    return year + "-" + month;
}

// Check whether two dates belong to the same month
function sameMonth(date1, date2) {
    return monthKey(date1) === monthKey(date2);
}

// Display the selected month's attendance
function render() {
    let key = monthKey(viewing);
    let month = attendanceData[key];

    if (!month) {
        month = {
            workingDays: 20,
            records: []
        };
    }

    let onTime = 0;
    let late = 0;

    // Count attendance records
    for (let i = 0; i < month.records.length; i++) {
        if (month.records[i].status === "onTime") {
            onTime++;
        }

        if (month.records[i].status === "late") {
            late++;
        }
    }

    // Calculate attendance percentage
    let percent = 0;

    if (month.workingDays > 0) {
        percent = Math.round((onTime / month.workingDays) * 100);
    }

    // Display month and attendance information
    let label = viewing.toLocaleString("en-US", {
        month: "long",
        year: "numeric"
    });

    document.getElementById("monthTitle").textContent = label;
    document.getElementById("chartMonth").textContent = label;
    document.getElementById("onTime").textContent = onTime;
    document.getElementById("late").textContent = late;
    document.getElementById("percent").textContent = percent + "%";
    document.getElementById("daysSub").textContent =
        "Out of " + month.workingDays + " school duty days";

    if (document.getElementById("monthHint")) {
        if (sameMonth(viewing, CURRENT_MONTH)) {
            document.getElementById("monthHint").textContent = "Current month";
        } else {
            document.getElementById("monthHint").textContent = "";
        }
    }

    if (document.getElementById("totalMarked")) {
        document.getElementById("totalMarked").textContent =
            "Total marked: " + month.records.length;
    }

    if (document.getElementById("standing")) {
        if (percent >= 75) {
            document.getElementById("standing").textContent = "Good Standing";
            document.getElementById("standing").className = "summary-sub standing good";
        } else {
            document.getElementById("standing").textContent = "Needs Improvement";
            document.getElementById("standing").className = "summary-sub standing warn";
        }
    }

    // Update other month labels
    let monthElements = document.querySelectorAll(".monthText");

    for (let i = 0; i < monthElements.length; i++) {
        monthElements[i].textContent = label;
    }

    // Enable or disable month buttons
    document.getElementById("prevMonth").disabled =
        sameMonth(viewing, FIRST_MONTH);

    document.getElementById("nextMonth").disabled =
        sameMonth(viewing, CURRENT_MONTH);

    // Display the weekly chart
    drawChart(month.records);
}

// Create the weekly attendance chart
function drawChart(records) {
    let perWeek = [0, 0, 0, 0];

    // Count on-time attendance for each week
    for (let i = 0; i < records.length; i++) {
        if (records[i].status === "onTime") {
            let week = records[i].week;

            if (week >= 1 && week <= 4) {
                perWeek[week - 1]++;
            }
        }
    }

    let max = WEEKLY_TARGET;

    // Find the highest weekly attendance count
    for (let i = 0; i < perWeek.length; i++) {
        if (perWeek[i] > max) {
            max = perWeek[i];
        }
    }

    // Create the chart bars
    let weeksHTML = "";
    let namesHTML = "";

    for (let i = 0; i < perWeek.length; i++) {
        let count = perWeek[i];
        let height = count > 0 ? Math.min(100, Math.round((count / max) * 100)) : 0;

        weeksHTML += `
            <div class="week-col" title="Week ${i + 1}: ${count} on-time days">
                <span class="week-count">${count}d</span>
                <div class="track">
                    <div class="fill" style="height:${height}%"></div>
                </div>
            </div>
        `;

        namesHTML += `<span>Week ${i + 1}</span>`;
    }

    document.getElementById("weeks").innerHTML = weeksHTML;
    document.getElementById("weekNames").innerHTML = namesHTML;
}

// Change the selected month
function changeMonth(step) {
    let nextDate = new Date(
        viewing.getFullYear(),
        viewing.getMonth() + step,
        1
    );

    if (nextDate < FIRST_MONTH || nextDate > CURRENT_MONTH) {
        return;
    }

    viewing = nextDate;
    render();
}

// Previous and next month buttons
document.getElementById("prevMonth").addEventListener("click", function () {
    changeMonth(-1);
});

document.getElementById("nextMonth").addEventListener("click", function () {
    changeMonth(1);
});

// Display student name
let studentName = localStorage.getItem("studentName");

if (studentName) {
    document.getElementById("userName").textContent = studentName;
    document.getElementById("dutyName").textContent = studentName;
} else {
    document.getElementById("userName").textContent = "Student";
    document.getElementById("dutyName").textContent = "Student";
}

// Duty QR badge modal
document.getElementById("showQr").addEventListener("click", function () {
    let activeName = document.getElementById("userName").textContent || "Student";
    let existing = document.getElementById("qrBadgeModal");

    if (existing) {
        existing.remove();
    }

    let modal = document.createElement("div");
    modal.id = "qrBadgeModal";
    modal.style.cssText =
        "position:fixed;inset:0;background:rgba(15,23,42,0.55);display:flex;align-items:center;justify-content:center;z-index:50;padding:16px;";
    modal.innerHTML = `
        <div style="background:#fff;color:#0f172a;border-radius:20px;padding:28px;max-width:340px;width:100%;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,0.25);">
            <p style="margin:0;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#64748b;">Prefects 2026 Duty Pass</p>
            <h3 style="margin:6px 0 4px;font-size:20px;color:#1e1b58;">${activeName}</h3>
            <p style="margin:0 0 18px;font-size:13px;color:#475569;">Main Gate &amp; Flagstaff</p>
            <div style="width:148px;height:148px;margin:0 auto 18px;border-radius:14px;border:2px dashed #cbd5e1;display:flex;align-items:center;justify-content:center;background:#f8fafc;font-weight:800;color:#1e1b58;font-size:13px;">
                QR &bull; ${activeName.slice(0, 8).toUpperCase()}
            </div>
            <button id="closeQrModal" style="width:100%;padding:10px 16px;border:none;border-radius:10px;background:#2d2a82;color:#fff;font-weight:700;cursor:pointer;">Close Pass</button>
        </div>
    `;

    document.body.appendChild(modal);

    document.getElementById("closeQrModal").addEventListener("click", function () {
        document.getElementById("qrBadgeModal").remove();
    });

    modal.addEventListener("click", function (event) {
        if (event.target === modal) {
            document.getElementById("qrBadgeModal").remove();
        }
    });
});

// Clear stored student name on sign out
document.getElementById("signOut").addEventListener("click", function () {
    localStorage.removeItem("studentName");
});

// Display attendance when the page loads
render();