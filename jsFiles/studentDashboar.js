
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

let viewing = new Date(CURRENT_MONTH);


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
            workingDays: 0,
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

    if (sameMonth(viewing, CURRENT_MONTH)) {
        document.getElementById("monthHint").textContent = "Current month";
    } else {
        document.getElementById("monthHint").textContent = "";
    }

    document.getElementById("onTime").textContent = onTime;
    document.getElementById("late").textContent = late;
    document.getElementById("percent").textContent = percent + "%";

    document.getElementById("totalMarked").textContent =
        "Total marked: " + month.records.length;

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

    let max = 8;

    // Find the highest weekly attendance count

    for (let i = 0; i < perWeek.length; i++) {

        if (perWeek[i] > max) {
            max = perWeek[i];
        }
    }

    // Create the chart bars

    let chartHTML = "";

    for (let i = 0; i < perWeek.length; i++) {

        let count = perWeek[i];

        let height = (count / max) * 85;

        chartHTML += `
            <div class="bar-col" title="Week ${i + 1}: ${count} on time">
                <span class="bar-value">${count}</span>
                <div class="bar" style="height:${height}%"></div>
            </div>
        `;
    }

    document.getElementById("chart").innerHTML = chartHTML;
}


// Change the selected month

function changeMonth(step) {

    viewing = new Date(
        viewing.getFullYear(),
        viewing.getMonth() + step,
        1
    );

    render();
}


// Previous and next month buttons

document.getElementById("prevMonth").addEventListener("click", function() {
    changeMonth(-1);
});

document.getElementById("nextMonth").addEventListener("click", function() {
    changeMonth(1);
});


// Display student name

let studentName = localStorage.getItem("studentName");

if (studentName) {
    document.getElementById("userName").textContent = studentName;
} else {
    document.getElementById("userName").textContent = "Student";
}


// Display attendance when the page loads

render();
