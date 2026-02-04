$(document).ready(function () {
  // Global variables
  let currentUser = null;
  let userType = null;
  userTypeEnum = {
    patient: "PATIENT",
    doctor: "DOCTOR",
  };

  // Show/Hide Login and Register forms
  $("#showRegisterBtn").click(function (e) {
    e.preventDefault();
    $("#loginSection").addClass("d-none");
    $("#registerSection").removeClass("d-none");
  });

  $("#showLoginBtn").click(function (e) {
    e.preventDefault();
    $("#registerSection").addClass("d-none");
    $("#loginSection").removeClass("d-none");
  });

  // Login Form Submit
  $("#loginForm #submit").click(function (e) {
    e.preventDefault();
    var emailData = $("#email").val();
    var passwordData = $("#password").val();
    var emailPattern = /[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/;

    if (emailData === "" || passwordData === "") {
      if (emailData === "") {
        $("#email").addClass("is-invalid");
      } else {
        $("#email").removeClass("is-invalid");
      }

      if (passwordData === "") {
        $("#password").addClass("is-invalid");
      } else {
        $("#password").removeClass("is-invalid");
      }
    } else if (!emailPattern.test(emailData)) {
      $("#email").addClass("is-invalid");
    }
    // Simulate login
    else {
      loginData = {
        email: $("#email").val(),
        password: $("#password").val(),
      };
      $.ajax({
        url: "http://localhost:8000/api/authController/login", // Replace with your API endpoint
        type: "POST",
        contentType: "application/json",
        data: JSON.stringify(loginData),
        success: function (response) {
          // Assuming the response contains the bearer token
          localStorage.setItem("userEmail", loginData.email)
          localStorage.setItem("bearerToken", response['jwt-token']);
          console.log("Bearer Token:", response['jwt-token']);

          $.ajax({
            url: "http://localhost:8000/api/authController/user",
            type: "POST",
            contentType: "application/json",
            data: JSON.stringify(loginData),
            success: function (response) {
              console.log("User fetched successfully:", response);
                  $("#email").removeClass("is-invalid");
                  $("#password").removeClass("is-invalid");
                  console.log("qqqqqq");

                  currentUser = {
                    id: 1,
                    name: "John Doe",
                    email: $('#loginForm input[type="email"]').val(),
                    type: response.role, // or 'doctor'
                  };
                  userType = currentUser.type;
                  localStorage.setItem("userId", response.userId);
                  localStorage.setItem("userType", userType);
                  
                  showDashboard();
                  $("#body-div").removeClass("my-5");
                  $("#body-div").removeClass("container");
              
            },
            error: function (error) {
              console.error("Error during user fetch:", error);
            },
          });
        },
        error: function (error) {
          console.error("Error during login:", error);
        },
      });
    }
  });

  // Register Form Submit
  $("#registerForm #submit").click(function (e) {
    e.preventDefault();
    // Simulate registration
    var registrationData = {
      name: $('#registerForm input[type="text"]').val(),
      email: $('#registerForm input[type="email"]').val(),
      password: $('#registerForm input[type="password"]').val(),
      role: userTypeEnum[$("#registerForm select").val()],
    };

    $.ajax({
      url: "http://localhost:8000/api/authController/register", // Replace with your API endpoint
      type: "POST",
      contentType: "application/json",
      data: JSON.stringify(registrationData),
      success: function (response) {
        console.log("User registered successfully:", response);
        
        loginData = {
          email: registrationData.email,
          password: registrationData.password,
        };
        $.ajax({
          url: "http://localhost:8000/api/authController/login", // Replace with your API endpoint
          type: "POST",
          contentType: "application/json",
          data: JSON.stringify(loginData),
          success: function (response) {
            // Assuming the response contains the bearer token
            
            localStorage.setItem('userId', response.userId)
            localStorage.setItem("userEmail", loginData.email)
            localStorage.setItem("bearerToken", response['jwt-token']);
            console.log("Bearer Token:", response['jwt-token']);

            
  
            $.ajax({
              url: "http://localhost:8000/api/authController/user",
              type: "POST",
              contentType: "application/json",
              data: JSON.stringify(loginData),
              success: function (response) {
                console.log("User fetched successfully:", response);
                var userData = response;
                var doctorData = {
                  user: {
                    userId: userData.userId, // Ensure this matches the user you added
                    name: userData.name,
                    email: userData.email,
                    password: userData.password,
                    role: userData.role,
                  },
                  specialization: "Cardiology",
                  experience: 10,
                  contactNumber: "1234567890",
                };
                var patientData = {
                  user: {
                    userId: userData.userId, // Ensure this matches the user you added
                    name: userData.name,
                    email: userData.email,
                    password: userData.password,
                    role: userData.role,
                  },
                  dateOfBirth: "1990-01-01", // Adjust as needed
                  gender: "MALE", // Adjust as needed
                  contactNumber: "1234567890", // Adjust as needed
                  medicalHistory: "No known allergies.", // Adjust as needed
                };
                $.ajax({
                  url:
                    userData.role == "PATIENT"
                      ? `http://localhost:8000/api/patient`
                      : "http://localhost:8000/api/doctor",
                  type: "POST",
  
                  headers: {
                    Authorization:
                      "Bearer " + localStorage.getItem("bearerToken"),
                      // 'Access-Control-Allow-Origin': 'http://127.0.0.1:5500'
                  },
  
                  contentType: "application/json",
                  data: JSON.stringify(
                    userData.role == "DOCTOR" ? doctorData : patientData
                  ),
                  success: function (response) {
                    console.log("Role created successfully:", response);
                    if(userData.role=="DOCTOR"){
                      localStorage.setItem("doctorId",response.doctorId)
                    }else{
                      localStorage.setItem("patientId",response.patientId)
                    }
                    
                    currentUser = {
                      id: 1,
                      name: userData.name,
                      email: $('#loginForm input[type="email"]').val(),
                      type: userData.role, // or 'doctor'
                    };
                    userType = currentUser.type;
                    localStorage.setItem("userType", `${userType}`);
                    
                    showDashboard();
                    
                  },
                  error: function (error) {
                    console.error("Error role creation:", error);
                  },
                });
              },
              error: function (error) {
                console.error("Error during user fetch:", error);
              },
            });
          },
          error: function (error) {
            console.error("Error during login:", error);
          },
        });
      },
      error: function (error) {
        console.error("Error during user registration:", error);
      },
    });

    

    // patient/dashboard.html
  });

  // Show Dashboard based on user type
  function showDashboard() {
    if (userType === "PATIENT") {
        window.location.href = "patient/dashboard.html";
    } else {
        window.location.href = "doctor/doctorDashboard.html";
    }
}

  // Load Patient Appointments
  function loadPatientAppointments() {
    // Simulate loading appointments
    const appointments = [
      {
        id: 1,
        doctor: "Dr. Jane Smith",
        specialization: "Cardiology",
        date: "2024-03-15",
        time: "10:30 AM",
        status: "upcoming",
      },
      {
        id: 2,
        doctor: "Dr. John Doe",
        specialization: "Neurology",
        date: "2024-03-20",
        time: "2:00 PM",
        status: "upcoming",
      },
    ];

    const appointmentsList = $("#appointmentsList");
    appointmentsList.empty();

    appointments.forEach((appointment) => {
      appointmentsList.append(`
                <div class="col-md-6 mb-4">
                    <div class="card appointment-card shadow-sm">
                        <div class="card-body">
                            <h5 class="card-title">${appointment.doctor}</h5>
                            <p class="card-text">
                                <small class="text-muted">${appointment.specialization}</small><br>
                                Date: ${appointment.date}<br>
                                Time: ${appointment.time}
                            </p>
                            <div class="d-flex justify-content-end gap-2">
                                <button class="btn btn-outline-danger btn-sm" onclick="cancelAppointment(${appointment.id})">
                                    Cancel
                                </button>
                                <button class="btn btn-outline-primary btn-sm" onclick="rescheduleAppointment(${appointment.id})">
                                    Reschedule
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `);
    });
  }

  // Load Doctor Appointments
  function loadDoctorAppointments() {
    // Simulate loading appointments
    const appointments = [
      {
        id: 1,
        patient: "John Smith",
        time: "3:00 PM",
        type: "Check-up",
        status: "Confirmed",
      },
      {
        id: 2,
        patient: "Emma Lee",
        time: "4:30 PM",
        type: "Follow-up",
        status: "Pending",
      },
    ];

    const appointmentsList = $("#todayAppointments");
    appointmentsList.empty();

    appointments.forEach((appointment) => {
      appointmentsList.append(`
                <tr>
                    <td>${appointment.time}</td>
                    <td>${appointment.patient}</td>
                    <td>${appointment.type}</td>
                    <td><span class="badge bg-primary">${appointment.status}</span></td>
                    <td>
                        <button class="btn btn-sm btn-outline-primary me-1">View</button>
                        <button class="btn btn-sm btn-outline-danger">Cancel</button>
                    </td>
                </tr>
            `);
    });
  }

  // Book Appointment
  $("#bookAppointmentBtn").click(function () {
    $("#bookingModal").modal("show");
  });

  // Confirm Booking
  $("#confirmBooking").click(function () {
    // Simulate booking confirmation
    alert("Appointment booked successfully!");
    $("#bookingModal").modal("hide");
    loadPatientAppointments(); // Reload appointments list
  });

  // Logout
  $("#logoutBtn").click(function () {
    currentUser = null;
    userType = null;
    $("#dashboardSection").addClass("d-none");
    $("#loginSection").removeClass("d-none");
  });

  // Initialize tooltips
});

// Cancel Appointment
function cancelAppointment(id) {
  if (confirm("Are you sure you want to cancel this appointment?")) {
    // Simulate cancellation
    alert("Appointment cancelled successfully!");
    loadPatientAppointments();
  }
}

// Reschedule Appointment
function rescheduleAppointment(id) {
  $("#bookingModal").modal("show");
  // Pre-fill form with existing appointment details
}
