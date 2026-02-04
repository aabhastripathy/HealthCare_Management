var userData;
var doctorData;
var appointments;
$(document).ready(function() {
    // Assuming you have a way to get the login data (e.g., from localStorage)
    const loginData = {
        // ... your login data here (e.g., token or user identifier)
    };

    $.ajax({
        url: "http://localhost:8000/api/authController/user",
        type: "POST",
        contentType: "application/json",
        data: JSON.stringify(loginData),
        success: function (response) {
            userData = response;
            $.ajax({
                url: `http://localhost:8000/api/doctor/user/${response.userId}/doctor/profile`,
                type: "GET",
                dataType: "json",
                headers: {
                    Authorization:
                      "Bearer " + localStorage.getItem("bearerToken"),

                  },
                success: function(response){
                    console.log(response)
                    doctorData = response;
                    localStorage.setItem("doctorId", doctorData.doctorId)
                    $('#doctor-data #name').text(userData.name)
                    $('#doctor-data #spec').text(doctorData.specialization)

                    // Fetch today's appointments
                    $.ajax({
                        url: `http://localhost:8000/api/doctor/${doctorData.doctorId}/appointments/today`,
                        type: 'GET',
                        dataType: 'json',
                        headers:{
                            Authorization: "Bearer " + localStorage.getItem('bearerToken')
                        },
                        success: function(response){
                            console.log(response)
                            appointments=response;
                            loadTodaySchedule(response);
                        },
                        error: function(error){
                            console.error("Error fetching today's schedule:",error)
                            // Optionally display an error message to the user
                        }
                    });

                    // Load recent patients
                    loadRecentPatients();
                },
                error: function(error){
                    console.error("Error fetching doctor data:",error)
                    // Optionally display an error message
                }
            });

        },
        error: function(error){
            console.error("Error in fetching user:",error);
            // Optionally redirect to a login page or display an error
        }
    })

    // Initialize tooltips
    $('[data-bs-toggle="tooltip"]').tooltip();

    // Block Time Form Submit
    $('#confirmBlockTime').click(function() {
        const formData = {
            date: $('#blockTimeForm input[type="date"]').val(),
            startTime: $('#blockTimeForm input[type="time"]').eq(0).val(),
            endTime: $('#blockTimeForm input[type="time"]').eq(1).val(),
            reason: $('#blockTimeForm input[type="text"]').val()
        };

        // Validate form
        if (!validateBlockTimeForm(formData)) {
            alert('Please fill all required fields');
            return;
        }

        // Block time slot
        blockTimeSlot(formData);
    });
});

function loadTodaySchedule(appointments) {
    const scheduleTable = $('#todaySchedule');
    scheduleTable.empty();

    appointments.forEach(appointment => {
        const statusClass = getStatusClass(appointment.status);
        scheduleTable.append(`
            <tr>
                <td>${appointment.appointmentDate + " " + appointment.appointmentTime}</td>
                <td>${appointment.patient.user.name}</td>
                <td>${appointment.reason}</td>
                <td><span class="badge ${statusClass}">${appointment.status}</span></td>
                <td>
                    <button class="btn btn-sm btn-outline-primary me-1" onclick="viewAppointment(${appointment.id})">
                        View
                    </button>
                    <button class="btn btn-sm btn-outline-success me-1" onclick="startAppointment(${appointment.id})">
                        Start
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="cancelAppointment(${appointment.id})">
                        Cancel
                    </button>
                </td>
            </tr>
        `);
    });
}

function loadRecentPatients() {
    // Simulate API call
    const patients = [
        {
            id: 1,
            name: 'John Smith',
            lastVisit: '2024-03-10',
            condition: 'Hypertension'
        },
        {
            id: 2,
            name: 'Emma Lee',
            lastVisit: '2024-03-09',
            condition: 'Diabetes'
        },
        {
            id: 3,
            name: 'Michael Brown',
            lastVisit: '2024-03-08',
            condition: 'Arthritis'
        }
    ];

    const patientsList = $('#recentPatients');
    patientsList.empty();

    patients.forEach(patient => {
        patientsList.append(`
            <div class="list-group-item">
                <div class="d-flex w-100 justify-content-between">
                    <h6 class="mb-1">${patient.name}</h6>
                    <small class="text-muted">${patient.lastVisit}</small>
                </div>
                <p class="mb-1">${patient.condition}</p>
                <div class="d-flex justify-content-end">
                    <button class="btn btn-sm btn-link" onclick="viewPatient(${patient.id})">
                        View Details
                    </button>
                </div>
            </div>
        `);
    });
}

function getStatusClass(status) {
    switch (status.toLowerCase()) {
        case 'confirmed':
            return 'bg-success';
        case 'in progress':
            return 'bg-primary';
        case 'waiting':
            return 'bg-warning';
        case 'cancelled':
            return 'bg-danger';
        default:
            return 'bg-secondary';
    }
}

function validateBlockTimeForm(formData) {
    return Object.values(formData).every(value => value !== '' && value !== undefined);
}

function blockTimeSlot(formData) {
    // Simulate API call
    setTimeout(() => {
        alert('Time slot blocked successfully!');
        $('#blockTimeModal').modal('hide');
        // Reload today's schedule after blocking time
        $.ajax({
            url: `http://localhost:8000/api/doctor/${doctorData.doctorId}/appointments/today`,
            type: 'GET',
            dataType: 'json',
            headers:{
                Authorization: "Bearer " + localStorage.getItem('bearerToken')
            },
            success: function(response){
                console.log(response)
                appointments=response;
                loadTodaySchedule(response);
            },
            error: function(error){
                console.error("Error fetching today's schedule:",error)
            }
        });
        $('#blockTimeForm')[0].reset();
    }, 1000);
}

function viewAppointment(id) {
    // Implement view appointment details
    alert('Viewing appointment ' + id);
}

function startAppointment(id) {
    // Implement start appointment
    if (confirm('Start appointment with patient?')) {
        // Update appointment status
        alert('Appointment started');
        // Reload today's schedule after starting appointment
        $.ajax({
            url: `http://localhost:8000/api/doctor/${doctorData.doctorId}/appointments/today`,
            type: 'GET',
            dataType: 'json',
            headers:{
                Authorization: "Bearer " + localStorage.getItem('bearerToken')
            },
            success: function(response){
                console.log(response)
                appointments=response;
                loadTodaySchedule(response);
            },
            error: function(error){
                console.error("Error fetching today's schedule:",error)
            }
        });
    }
}

function cancelAppointment(id) {
    // Implement cancel appointment
    if (confirm('Are you sure you want to cancel this appointment?')) {
        // Update appointment status
        alert('Appointment cancelled');
        // Reload today's schedule after cancelling appointment
        $.ajax({
            url: `http://localhost:8000/api/doctor/${doctorData.doctorId}/appointments/today`,
            type: 'GET',
            dataType: 'json',
            headers:{
                Authorization: "Bearer " + localStorage.getItem('bearerToken')
            },
            success: function(response){
                console.log(response)
                appointments=response;
                loadTodaySchedule(response);
            },
            error: function(error){
                console.error("Error fetching today's schedule:",error)
            }
        });
    }
}

function viewPatient(id) {
    // Implement view patient details
    window.location.href = `patient-details.html?id=${id}`;
}