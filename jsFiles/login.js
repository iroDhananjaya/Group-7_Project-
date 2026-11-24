const adminBtn = document.getElementById("adminBtn");
const studentBtn = document.getElementById("studentBtn");

adminBtn.addEventListener("click", function (){
    // Handle admin button click
    console.log("Admin button clicked");
    window.location.href = "/Group-7_Project-/htmlFiles/adminLogin.html"; // Redirect to admin login page
});

studentBtn.addEventListener("click", function (){
    // Handle student button click
    console.log("Student button clicked");
    window.location.href = "/Group-7_Project-/htmlFiles/studentLogin.html"; // Redirect to student login page
});