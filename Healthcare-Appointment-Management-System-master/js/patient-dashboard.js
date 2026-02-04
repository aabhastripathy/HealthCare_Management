function getAppointments(){
  $.ajax({
    url: `http://localhost:8000/api/patient/profile/${localStorage.getItem("userId")}`,
    type: 'GET',
    dataType: 'json',
    headers: {
      Authorization: "Bearer " + localStorage.getItem("bearerToken")
    },
    success: function(response) {
      patientData = response;
      localStorage.setItem("patientId", patientData.patientId)
      console.log(response)
      $("#userName").text(`Welcome back, ${response.user.name}`)
      $("#allergies").text(response.medicalHistory)
      $.ajax({
        url: `http://localhost:8000/api/appointments/status?patientUserId=${patientData.user.userId}&status=SCHEDULED&status=RESCHEDULED`,
        method: "GET",
        dataType: "json",
        headers: {
          Authorization: 'Bearer ' + localStorage.getItem('bearerToken'),
        },
        success: function(response) {
          console.log("Appointments by Status:", response);
          if (response && response.message) {
            console.log(response.message);
          }
          
          loadAppointments(response.appointments);

        },
        error: function(error) {
          console.error("Error fetching filtered appointments:", error);
          if (error.responseJSON && error.responseJSON.message) {
            console.error("Error Message:", error.responseJSON.message);
          } else {
            console.error("An unexpected error occurred.");
          }
        }
      });
    },
    error: function(error) {
      console.error("Error fetching patients data", error)
    }
  })
}

$(document).ready(function() {

    var patientData;
  
    $.ajax({
      url: `http://localhost:8000/api/patient/profile/${localStorage.getItem("userId")}`,
      type: 'GET',
      dataType: 'json',
      headers: {
        Authorization: "Bearer " + localStorage.getItem("bearerToken")
      },
      success: function(response) {
        patientData = response;
        localStorage.setItem("patientId", patientData.patientId)
        console.log(response)
        $("#userName").text(`Welcome back, ${response.user.name}`)
        $("#allergies").text(response.medicalHistory)
        $.ajax({
          url: `http://localhost:8000/api/appointments/status?patientUserId=${patientData.user.userId}&status=SCHEDULED&status=RESCHEDULED`,
          method: "GET",
          dataType: "json",
          headers: {
            Authorization: 'Bearer ' + localStorage.getItem('bearerToken'),
          },
          success: function(response) {
            console.log("Appointments by Status:", response);
            if (response && response.message) {
              console.log(response.message);
            }
            
            loadAppointments(response.appointments);
  
          },
          error: function(error) {
            console.error("Error fetching filtered appointments:", error);
            if (error.responseJSON && error.responseJSON.message) {
              console.error("Error Message:", error.responseJSON.message);
            } else {
              console.error("An unexpected error occurred.");
            }
          }
        });
      },
      error: function(error) {
        console.error("Error fetching patients data", error)
      }
    })
    
    $("#modalClose").click(function(){
      $("#bookingModal").addClass("d-none")
    })
    $("#modalClose").click(function(){
      $("#bookingModal").removeClass("d-none")
    })
    // Initialize tooltips
    $('[data-bs-toggle="tooltip"]').tooltip();
  
    // Book Appointment
    $('#confirmBooking').click(function() {
      const formData = {
        specialization: $('#bookingForm select').eq(0).val(),
        appointmentDate: $('#bookingForm input[type="date"]').val(),
        appointmentTime: $('#bookingForm select').eq(2).val(),
        reason: $('#bookingForm textarea').val(),
        patient: {
          patientId: patientData.patientId
        },
        doctor: {
          doctorId: parseInt($('#bookingForm select').eq(1).val()),
        },
        status: "SCHEDULED"
      };
  
  
      // Validate form
      if (!validateBookingForm(formData)) {
        alert('Please fill all required fields');
        return;
      }
  
      console.log(formData)
  
      // Simulate booking
      bookAppointment(formData);
      // $("#bookingModal").addClass("d-none")
    });
  
    // Handle specialization change
    $('#bookingForm select').eq(0).change(function() {
      loadDoctors($(this).val());
    });
  
    // Handle doctor change
    $('#bookingForm select').eq(1).change(function() {
      loadAvailableSlots($(this).val(), $('#bookingForm input[type="date"]').val());
    });
  
    // Handle date change
    $('#bookingForm input[type="date"]').change(function() {
      const selectedDoctor = $('#bookingForm select').eq(1).val();
      if (selectedDoctor) {
        loadAvailableSlots(selectedDoctor, $(this).val());
      }
    });
  });
  
  function loadAppointments(appointments) {
  
    const appointmentsList = $('#appointmentsList');
    appointmentsList.empty();
    
    appointments.forEach(appointment => {
      appointmentsList.append(`
          <div class="col-md-6 mb-4">
              <div class="card appointment-card shadow-sm">
                  <div class="card-body">
                      <h5 class="card-title">Dr. ${appointment.doctor.user.name}</h5>
                      <p class="card-text">
                          <small class="text-muted">${appointment.doctor.specialization}</small><br>
                          Date: ${appointment.appointmentDate}<br>
                          Time: ${appointment.appointmentTime}
                      </p>
                      <div class="d-flex justify-content-end gap-2">
                          <button class="btn btn-outline-danger btn-sm" onclick="cancelAppointment(${appointment.appointmentId})">
                              Cancel
                          </button>
                          <button class="btn btn-outline-primary btn-sm" onclick="rescheduleAppointment(${appointment.appointmentId}, '${appointment.appointmentDate}', '${appointment.appointmentTime}', '${appointment.doctor.doctorId}', '${appointment.doctor.specialization}', '${appointment.reason}')">
                              Reschedule
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      `);
    });
  }
  
  function loadDoctors(specialization) {
    const doctors = {};
  
    $.ajax({
      url: "http://localhost:8000/api/doctor/list",
      type: 'GET',
      dataType: 'json',
      headers: {
        Authorization: "Bearer " + localStorage.getItem('bearerToken')
      },
      success: function(response) {
        console.log(response)
        response.forEach(response => {
          if (!doctors[response.specialization]) {
            doctors[response.specialization] = [];
          }
          doctors[response.specialization].push({
            id: response.doctorId,
            name: response.user.name
          })
        })
        const doctorSelect = $('#bookingForm select').eq(1);
        doctorSelect.empty().append('<option value="">Select Doctor</option>');
  
        if (doctors[specialization]) {
          doctors[specialization].forEach(doctor => {
            doctorSelect.append(`<option value="${doctor.id}">${doctor.name}</option>`);
          });
        }
      },
      error: function(error) {
        console.error("Error fetching doctors list", error)
      }
    })
  
  
  }
  
  function loadAvailableSlots(doctorId, date) {
    // Simulate API call
    const slots = [
      '09:00 AM',
      '09:30 AM',
      '10:00 AM',
      '10:30 AM',
      '11:00 AM',
      '11:30 AM',
      '02:00 PM',
      '02:30 PM',
      '03:00 PM',
      '03:30 PM'
    ];
  
    const timeSelect = $('#bookingForm select').eq(2);
    timeSelect.empty().append('<option value="">Select Time</option>');
  
    slots.forEach(slot => {
      timeSelect.append(`<option value="${slot}">${slot}</option>`);
    });
  }
  
  function validateBookingForm(formData) {
    return Object.values(formData).every(value => value !== '' && value !== undefined);
  }
  
  function bookAppointment(formData) {
    $.ajax({
      url: "http://localhost:8000/api/appointments/create",
      type: 'POST',
      headers: {
        Authorization: "Bearer " + localStorage.getItem("bearerToken")
      },
      contentType: 'application/json',
      data: JSON.stringify(formData),
      success: function(response) {
        console.log("Appointment Booked")
        alert('Appointment booked successfully!');
        $('#bookingModal').modal('hide');
        getAppointments();
        $('#bookingForm')[0].reset();
      },
      error: function(error) {
        console.error("Error in booking appointment", error)
      }
    })
  }
  
  function cancelAppointment(appointmentId) {
    if (confirm('Are you sure you want to cancel this appointment?')) {
      updateAppointment(appointmentId, { status: 'CANCELLED' });
    }
  }
  
  function rescheduleAppointment(appointmentId, appointmentDate, appointmentTime, doctorId, specialization, reason) { // added parameters
    // Pre-fill form
    $('#bookingForm select').eq(0).val(specialization).trigger('change');
    setTimeout(() => {
      $('#bookingForm select').eq(1).val(doctorId).trigger('change');
      $('#bookingForm input[type="date"]').val(appointmentDate);
      $('#bookingForm select').eq(2).val(appointmentTime);
      $('#bookingForm textarea').val(reason);
    }, 100);
  
    $('#bookingModal').modal('show');
  
    // *THIS IS THE CRITICAL CHANGE*
    $('#confirmBooking').off('click').on('click', function() { //remove previous click handler and add new
      const formData = {
        appointmentDate: $('#bookingForm input[type="date"]').val(),
        appointmentTime: $('#bookingForm select').eq(2).val(),
        reason: $('#bookingForm textarea').val(),
        status: 'RESCHEDULED'
      };
  
      if (!validateBookingForm(formData)) {
        alert('Please fill all required fields');
        return;
      }
      updateAppointment(appointmentId, formData);
    });
  }
  
  function updateAppointment(appointmentId, updates) {
    $.ajax({
      url: `http://localhost:8000/api/appointments/update/${appointmentId}`,
      type: 'PATCH',
      contentType: 'application/json',
      headers: {
        Authorization: "Bearer " + localStorage.getItem("bearerToken")
      },
      data: JSON.stringify(updates),
      success: function(response) {
        console.log("Appointment updated successfully:", response);
        alert('Appointment updated successfully!');
        $('#bookingModal').modal('hide');
        loadAppointments();
        $('#bookingForm')[0].reset();
      },
      error: function(error) {
        console.error("Error updating appointment:", error);
      }
    });
  }
  