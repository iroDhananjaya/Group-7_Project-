
//  Attendance data (SAMPLE DATA ONLY) 

let attendanceData = {
    "2026-10-30": {
        totalPrefects: 20,
        records: [
            { name: "Dhananjaya", time: "07:00" },
            { name: "Student 1", time: "07:01" },
            { name: "Student 2", time: "07:02" },
            { name: "Student 3", time: "07:03" },
            { name: "Student 4", time: "07:04" },
            { name: "Student 5", time: "07:05" },
            { name: "Student 6", time: "07:06" },
            { name: "Student 7", time: "07:07" },
            { name: "Student 8", time: "07:08" },
            { name: "Student 9", time: "07:09" },
            { name: "Student 10", time: "07:10" },
            { name: "Student 11", time: "07:11" },
            { name: "Student 12", time: "07:12" },
            { name: "Student 13", time: "07:14" },
            { name: "Student 14", time: "07:16" },
            { name: "Student 15", time: "07:19" },
            { name: "Irosha", time: "07:21" },
            { name: "Student 16", time: "07:25" }
        ]
    }
};

const CUTOFF = "07:20";

// Initially selected date
let viewing = new Date(2026, 9, 30);


//  Helper functions 

// Convert date into YYYY-MM-DD format
function dayKey(date) {
    let month = date.getMonth() + 1;
    let day = date.getDate();

    if (month < 10) {
        month = "0" + month;
    }

    if (day < 10) {
        day = "0" + day;
    }

    return date.getFullYear() + "-" + month + "-" + day;
}


// Check whether two dates are the same
function sameDay(a, b) {
    return dayKey(a) === dayKey(b);
}


// Display 1 as 1st, 2 as 2nd, 3 as 3rd, 30 as 30th
function withSuffix(n) {
    if (n >= 11 && n <= 13) {
        return n + "th";
    }

    if (n % 10 === 1) {
        return n + "st";
    }

    if (n % 10 === 2) {
        return n + "nd";
    }

    if (n % 10 === 3) {
        return n + "rd";
    }

    return n + "th";
}


// Convert "07:05" into "7.05 a.m"
function showTime(time) {
    let hour = Number(time.split(":")[0]);
    let minute = time.split(":")[1];

    let ampm = hour < 12 ? "a.m" : "p.m";

    if (hour === 0) {
        hour = 12;
    } else if (hour > 12) {
        hour = hour - 12;
    }

    return hour + "." + minute + " " + ampm;
}


// Create an attendance row
function addRow(container, name, time) {
    let row = document.createElement("div");
    row.className = "row";

    let nameSpan = document.createElement("span");
    nameSpan.textContent = name;

    let timeSpan = document.createElement("span");
    timeSpan.textContent = showTime(time);

    row.appendChild(nameSpan);
    row.appendChild(timeSpan);

    container.appendChild(row);
}


//  Display the selected day 

function render() {

    // Get attendance data for the selected date
    let day = attendanceData[dayKey(viewing)];

    // If there are no records for that date
    if (!day) {
        day = {
            totalPrefects: 0,
            records: []
        };
    }

    // Separate on-time and late records
    let onTimeRecords = [];
    let lateRecords = [];

    for (let i = 0; i < day.records.length; i++) {

        if (day.records[i].time < CUTOFF) {
            onTimeRecords.push(day.records[i]);
        } else {
            lateRecords.push(day.records[i]);
        }
    }

    // Calculate attendance percentage
    let percent = 0;

    if (day.totalPrefects > 0) {
        percent = Math.round(
            (onTimeRecords.length / day.totalPrefects) * 100
        );
    }

    // Format selected date
    let monthLabel = viewing.toLocaleString("en-US", {
        month: "long",
        year: "numeric"
    });

    let dayLabel = withSuffix(viewing.getDate()) + " " + monthLabel;


    // Update dashboard information
    document.getElementById("dayTitle").textContent = dayLabel;

    document.getElementById("dayHint").textContent = "";

    document.getElementById("onTime").textContent = onTimeRecords.length;

    document.getElementById("late").textContent = lateRecords.length;

    document.getElementById("percent").textContent = percent + "%";

    document.getElementById("totalMarked").textContent =
        "Total marked: " + day.records.length;


    // Update month labels
    let monthElements = document.querySelectorAll(".monthText");

    for (let i = 0; i < monthElements.length; i++) {
        monthElements[i].textContent = monthLabel;
    }


    // Draw the attendance chart
    drawChart(
        onTimeRecords.length,
        lateRecords.length,
        day.totalPrefects
    );


    // Display attendance lists
    let onTimeList = document.getElementById("onTimeList");
    let lateList = document.getElementById("lateList");

    // Clear previous records
    onTimeList.innerHTML = "";
    lateList.innerHTML = "";


    // Display on-time students
    for (let i = 0; i < onTimeRecords.length; i++) {
        addRow(
            onTimeList,
            onTimeRecords[i].name,
            onTimeRecords[i].time
        );
    }


    // Display late students
    for (let i = 0; i < lateRecords.length; i++) {
        addRow(
            lateList,
            lateRecords[i].name,
            lateRecords[i].time
        );
    }
}


//  Draw two attendance bars 

function drawChart(onTime, late, total) {

    let max = Math.max(20, total);

    let onTimeHeight = (onTime / max) * 85;
    let lateHeight = (late / max) * 85;

    document.getElementById("chart").innerHTML = `

        <div class="bar-col" title="On time: ${onTime}">

            <span class="bar-value">${onTime}</span>

            <div class="bar" style="height:${onTimeHeight}%"></div>

            <span class="bar-label">On time</span>

        </div>


        <div class="bar-col" title="Late: ${late}">

            <span class="bar-value red">${late}</span>

            <div class="bar red" style="height:${lateHeight}%"></div>

            <span class="bar-label">Late</span>

        </div>

    `;
}


//  Download attendance as CSV 

function downloadSheet() {

    let day = attendanceData[dayKey(viewing)];

    let records = day ? day.records : [];

    let csv = "Student,Time,Status\n";

    for (let i = 0; i < records.length; i++) {

        let status = records[i].time < CUTOFF
            ? "On time"
            : "Late";

        csv += records[i].name + ","
            + showTime(records[i].time) + ","
            + status + "\n";
    }

    // Create CSV file
    let blob = new Blob([csv], {
        type: "text/csv"
    });

    let link = document.createElement("a");

    link.href = URL.createObjectURL(blob);

    link.download = "attendance-" + dayKey(viewing) + ".csv";

    link.click();

    URL.revokeObjectURL(link.href);
}


//  Change selected date 

function changeDay(step) {

    viewing = new Date(
        viewing.getFullYear(),
        viewing.getMonth(),
        viewing.getDate() + step
    );

    render();
}



// Previous day button
document.getElementById("prevDay").addEventListener("click", function() {
    changeDay(-1);
});


// Next day button
document.getElementById("nextDay").addEventListener("click", function() {
    changeDay(1);
});


// Download button
document.getElementById("downloadBtn").addEventListener("click", downloadSheet);



render();
