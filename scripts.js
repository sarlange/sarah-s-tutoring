// Initialize flatpickr for selecting multiple dates 
flatpickr("#shiftDates", {
    mode: "multiple",
    dateFormat: "Y-m-d",
    minDate: "today",
    onChange: function(selectedDates, dateStr, instance) {
        const timePickersContainer = document.getElementById('timePickersContainer');
        timePickersContainer.innerHTML = ''; // Clear previous time pickers

        // Add a time picker for each selected date
        selectedDates.forEach((date, index) => {
            const dateFormatted = instance.formatDate(date, "Y-m-d");
            const timePickerHTML = `
                <label for="time-${index}">Select time for ${dateFormatted}:</label>
                <input type="time" id="time-${dateFormatted}" name="time-${dateFormatted}" required><br>
            `;
            timePickersContainer.insertAdjacentHTML('beforeend', timePickerHTML);
        });
    }
});

document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('scheduleForm').addEventListener('submit', function(event) {
        event.preventDefault(); // Prevent form submission

        const name = document.getElementById('name').value;
        const number = document.getElementById('number').value;
        const helpDescription = document.getElementById('helpDescription').value;
        const dates = document.getElementById('shiftDates')._flatpickr.selectedDates.map(date => date.toISOString().split('T')[0]);

        // Gather dates with corresponding times
        const dateTimeEntries = dates.map(date => {
            // Access each date's specific time input by dateFormatted ID
            const time = document.getElementById(`time-${date}`).value;
            return `${date} at ${time}`;
        }).join(", ");

        const formData = new FormData();
        formData.append('name', name);
        formData.append('number', number);
        formData.append('dates', dates.join(', '));
        formData.append('dateTimeEntries', dateTimeEntries);
        formData.append('helpDescription', helpDescription);

        fetch('https://script.google.com/macros/s/AKfycbxril2msGgfiy69c49yxr5d7RcJX1wXmmWNdli7AcxJo7qk4pDAQmS4LOh79f6XKGbE2Q/exec', {
            method: 'POST',
            body: formData
        })
        .then(response => response.text())
        .then(result => {
            // Show confirmation and reset form
            document.getElementById('confirmation').innerText = `Thank you, ${name}! Your sessions are scheduled as follows: ${dateTimeEntries}`;
            document.getElementById('scheduleForm').style.display = 'none';
            document.getElementById('confirmationSection').style.display = 'block';
            document.getElementById('scheduleForm').reset();
        })
        .catch(error => console.error('Error submitting the form:', error));
    });
});

document.addEventListener("DOMContentLoaded", function() {
  const featureCards = document.querySelectorAll(".feature-card");
  const infoBox = document.getElementById("feature-info");

  featureCards.forEach(card => {
    card.addEventListener("click", function() {
      infoBox.textContent = this.getAttribute("data-info");
    });
  });
});

document.querySelectorAll('.service-icon').forEach(icon => {
  icon.addEventListener('click', function() {
    // Remove active class from other items to reset them
    document.querySelectorAll('.service-icon').forEach(i => i.classList.remove('active'));
    document.querySelectorAll('.service-description').forEach(desc => desc.classList.remove('active'));
    
    // Add active class to clicked icon and its corresponding description
    this.classList.add('active');
    const description = this.nextElementSibling;
    if (description && description.classList.contains('service-description')) {
      description.classList.add('active');
    }
  });
});
