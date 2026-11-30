// ================= 1. LANDING PAGE NAVIGATION TABS =================
function openTab(tabName) {
  // Hide all tabs
  var tabs = document.querySelectorAll(".login-tab");
  for (var i = 0; i < tabs.length; i++) {
    tabs[i].classList.add("hidden");
  }

  // Remove active highlight from all nav buttons
  var navBtns = document.querySelectorAll(".nav-link");
  for (var j = 0; j < navBtns.length; j++) {
    navBtns[j].classList.remove("active-nav");
  }

  // Show clicked tab and highlight its nav button
  document.getElementById("tab-" + tabName).classList.remove("hidden");
  document.getElementById("nav-" + tabName).classList.add("active-nav");
}

// When user clicks BOOKINGS on login screen before signing in
function openBookingsNotice() {
  openTab("home");
  var msg = document.getElementById("login-msg");
  msg.textContent = "Please login with your Admin ID & Password to access Bookings.";
  msg.className = "alert-box info";
}

// Show / Hide Password checkbox
function togglePassword() {
  var passField = document.getElementById("admin-password");
  if (passField.type === "password") {
    passField.type = "text";
  } else {
    passField.type = "password";
  }
}

// ================= 2. ADMIN LOGIN & LOGOUT =================
document.getElementById("admin-login-form").addEventListener("submit", function (event) {
  event.preventDefault();

  var enteredId = document.getElementById("admin-id").value.trim().toLowerCase();
  var enteredPass = document.getElementById("admin-password").value.trim();
  var msg = document.getElementById("login-msg");

  if (enteredId === "" || enteredPass === "") {
    msg.textContent = "Error: Please enter both Admin ID and Password!";
    msg.className = "alert-box error";
    return;
  }

  // Fixed Admin Credentials (Easy to test in viva)
  if (enteredId === "admin" && enteredPass === "lpu123") {
    msg.className = "alert-box hidden";
    document.getElementById("login-screen").classList.add("hidden");
    document.getElementById("portal-screen").classList.remove("hidden");
    document.getElementById("welcome-admin").textContent = "Logged in as: Admin (LPU)";
    window.scrollTo(0, 0);
  } else {
    msg.textContent = "Invalid Admin ID or Password! (Use ID: admin, Pass: lpu123)";
    msg.className = "alert-box error";
  }
});

function logoutAdmin() {
  document.getElementById("admin-login-form").reset();
  document.getElementById("portal-screen").classList.add("hidden");
  document.getElementById("login-screen").classList.remove("hidden");
  openTab("home");
}

// Public Enquiry Form on Landing Page
document.getElementById("public-enquiry-form").addEventListener("submit", function (event) {
  event.preventDefault();
  var name = document.getElementById("pub-name").value.trim();
  var contact = document.getElementById("pub-contact").value.trim();
  var query = document.getElementById("pub-query").value.trim();
  var msgBox = document.getElementById("pub-enq-msg");

  if (name === "" || contact === "" || query === "") {
    msgBox.textContent = "Please fill in all fields before submitting.";
    msgBox.className = "alert-box error";
    return;
  }

  msgBox.textContent = "Thanks " + name + "! Your enquiry has been submitted to LPU Hostel Helpdesk.";
  msgBox.className = "alert-box success";
  document.getElementById("public-enquiry-form").reset();
});

// ================= 3. MAIN BOOKING PORTAL LOGIC =================

// Get today's local date (YYYY-MM-DD)
var d = new Date();
var todayDate =
  d.getFullYear() + "-" +
  String(d.getMonth() + 1).padStart(2, "0") + "-" +
  String(d.getDate()).padStart(2, "0");

// Load bookings from localStorage or load 3 sample records
var bookings = JSON.parse(localStorage.getItem("hostelBookings"));

if (!bookings || bookings.length === 0) {
  bookings = [
    {
      id: 101,
      name: "Aarav Verma",
      regNo: "12610421",
      room: "TV Lounge",
      date: todayDate,
      slot: "08:00 PM - 09:00 PM",
      purpose: "Cricket Match Screening",
      status: "Approved"
    },
    {
      id: 102,
      name: "Rohan Sharma",
      regNo: "12611209",
      room: "Group Study Hall",
      date: todayDate,
      slot: "05:00 PM - 06:00 PM",
      purpose: "Coding Group Discussion",
      status: "Pending"
    },
    {
      id: 103,
      name: "Kabir Singh",
      regNo: "12611845",
      room: "Indoor Games Room",
      date: todayDate,
      slot: "04:00 PM - 05:00 PM",
      purpose: "Table Tennis Practice",
      status: "Completed"
    }
  ];
  localStorage.setItem("hostelBookings", JSON.stringify(bookings));
}

var editId = null;

function showMessage(text, type) {
  var msgBox = document.getElementById("message-box");
  msgBox.textContent = text;
  msgBox.className = "message " + type;

  setTimeout(function () {
    msgBox.className = "message hidden";
  }, 4000);
}

function updateDashboard() {
  var total = bookings.length;
  var pending = 0;
  var approved = 0;
  var cancelled = 0;

  for (var i = 0; i < bookings.length; i++) {
    if (bookings[i].status === "Pending") pending++;
    else if (bookings[i].status === "Approved") approved++;
    else if (bookings[i].status === "Cancelled") cancelled++;
  }

  document.getElementById("total-count").textContent = total;
  document.getElementById("pending-count").textContent = pending;
  document.getElementById("approved-count").textContent = approved;
  document.getElementById("cancelled-count").textContent = cancelled;
}

function saveAndRefresh() {
  localStorage.setItem("hostelBookings", JSON.stringify(bookings));
  updateDashboard();
  renderTable();
}

// Add or Update Booking
document.getElementById("booking-form").addEventListener("submit", function (event) {
  event.preventDefault();

  var name = document.getElementById("student-name").value.trim();
  var regNo = document.getElementById("reg-no").value.trim();
  var room = document.getElementById("room-category").value;
  var date = document.getElementById("booking-date").value;
  var slot = document.getElementById("time-slot").value;
  var purpose = document.getElementById("purpose").value.trim();

  if (name === "" || regNo === "" || room === "" || date === "" || slot === "" || purpose === "") {
    showMessage("Error: Please fill in all required fields!", "error");
    return;
  }

  if (date < todayDate) {
    showMessage("Error: You cannot book a room for a past date!", "error");
    return;
  }

  // Double-booking validation
  for (var i = 0; i < bookings.length; i++) {
    var item = bookings[i];
    if (
      item.id !== editId &&
      item.room === room &&
      item.date === date &&
      item.slot === slot &&
      item.status !== "Cancelled"
    ) {
      showMessage("Error: " + room + " is already booked for this date and time slot!", "error");
      return;
    }
  }

  if (editId === null) {
    bookings.unshift({
      id: Date.now(),
      name: name,
      regNo: regNo,
      room: room,
      date: date,
      slot: slot,
      purpose: purpose,
      status: "Pending"
    });
    showMessage("Success: New booking added with Pending status!", "success");
  } else {
    for (var j = 0; j < bookings.length; j++) {
      if (bookings[j].id === editId) {
        bookings[j].name = name;
        bookings[j].regNo = regNo;
        bookings[j].room = room;
        bookings[j].date = date;
        bookings[j].slot = slot;
        bookings[j].purpose = purpose;
        break;
      }
    }
    showMessage("Success: Booking updated successfully!", "success");
  }

  resetForm();
  saveAndRefresh();
});

function resetForm() {
  document.getElementById("booking-form").reset();
  editId = null;
  document.getElementById("form-title").textContent = "Book a Common Room";
  document.getElementById("submit-btn").textContent = "Submit Booking";
  document.getElementById("cancel-edit-btn").classList.add("hidden");
}

function editBooking(id) {
  for (var i = 0; i < bookings.length; i++) {
    if (bookings[i].id === id) {
      document.getElementById("student-name").value = bookings[i].name;
      document.getElementById("reg-no").value = bookings[i].regNo;
      document.getElementById("room-category").value = bookings[i].room;
      document.getElementById("booking-date").value = bookings[i].date;
      document.getElementById("time-slot").value = bookings[i].slot;
      document.getElementById("purpose").value = bookings[i].purpose;

      editId = id;
      document.getElementById("form-title").textContent = "Update Booking Details";
      document.getElementById("submit-btn").textContent = "Update Booking";
      document.getElementById("cancel-edit-btn").classList.remove("hidden");

      document.getElementById("sec-book").scrollIntoView({ behavior: "smooth" });
      break;
    }
  }
}

function changeStatus(id, newStatus) {
  for (var i = 0; i < bookings.length; i++) {
    if (bookings[i].id === id) {
      bookings[i].status = newStatus;
      break;
    }
  }
  showMessage("Status updated to " + newStatus + "!", "success");
  saveAndRefresh();
}

function deleteBooking(id) {
  if (!confirm("Are you sure you want to delete this booking?")) {
    return;
  }
  var updated = [];
  for (var i = 0; i < bookings.length; i++) {
    if (bookings[i].id !== id) {
      updated.push(bookings[i]);
    }
  }
  bookings = updated;
  showMessage("Booking deleted successfully.", "success");
  saveAndRefresh();
}

function clearFilters() {
  document.getElementById("search-input").value = "";
  document.getElementById("filter-category").value = "All";
  document.getElementById("filter-status").value = "All";
  renderTable();
}

function renderTable() {
  var searchText = document.getElementById("search-input").value.toLowerCase();
  var selectedCategory = document.getElementById("filter-category").value;
  var selectedStatus = document.getElementById("filter-status").value;

  var tableBody = document.getElementById("booking-list");
  tableBody.innerHTML = "";
  var matchCount = 0;

  for (var i = 0; i < bookings.length; i++) {
    var b = bookings[i];

    var matchesSearch =
      b.name.toLowerCase().indexOf(searchText) !== -1 ||
      b.regNo.toLowerCase().indexOf(searchText) !== -1;
    var matchesCategory = selectedCategory === "All" || b.room === selectedCategory;
    var matchesStatus = selectedStatus === "All" || b.status === selectedStatus;

    if (matchesSearch && matchesCategory && matchesStatus) {
      matchCount++;
      tableBody.innerHTML +=
        "<tr>" +
        "<td><strong>" + b.name + "</strong><br><small>Reg: " + b.regNo + "</small></td>" +
        "<td>" + b.room + "</td>" +
        "<td>" + b.date + "<br><small>" + b.slot + "</small></td>" +
        "<td>" + b.purpose + "</td>" +
        "<td><span class='badge " + b.status + "'>" + b.status + "</span></td>" +
        "<td>" +
          "<button class='action-btn btn-approve' onclick='changeStatus(" + b.id + ", \"Approved\")'>Approve</button>" +
          "<button class='action-btn btn-complete' onclick='changeStatus(" + b.id + ", \"Completed\")'>Complete</button>" +
          "<button class='action-btn btn-edit' onclick='editBooking(" + b.id + ")'>Edit</button>" +
          "<button class='action-btn btn-cancel' onclick='changeStatus(" + b.id + ", \"Cancelled\")'>Cancel</button>" +
          "<button class='action-btn btn-delete' onclick='deleteBooking(" + b.id + ")'>Delete</button>" +
        "</td>" +
        "</tr>";
    }
  }

  if (matchCount === 0) {
    tableBody.innerHTML = "<tr><td colspan='6' style='text-align:center;'>No booking records found.</td></tr>";
  }
}

// Portal Enquiry Form
document.getElementById("enquiry-form").addEventListener("submit", function (event) {
  event.preventDefault();
  var enqName = document.getElementById("enq-name").value.trim();
  var enqContact = document.getElementById("enq-contact").value.trim();
  var enqMsg = document.getElementById("enq-message").value.trim();
  var statusBox = document.getElementById("enquiry-status");

  if (enqName === "" || enqContact === "" || enqMsg === "") {
    statusBox.textContent = "Error: Please fill in your name, contact, and enquiry!";
    statusBox.className = "message error";
    return;
  }

  statusBox.textContent = "Thank you " + enqName + "! Your enquiry has been received.";
  statusBox.className = "message success";
  document.getElementById("enquiry-form").reset();
});

// Initial Load
updateDashboard();
renderTable();