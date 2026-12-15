(function () {
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".site-nav");

  if (menuButton && navigation) {
    menuButton.addEventListener("click", function () {
      const isOpen = navigation.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
    });

    navigation.addEventListener("click", function (event) {
      if (event.target.matches("a")) {
        navigation.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
      }
    });
  }

  document.querySelectorAll(".faq-question").forEach(function (button) {
    button.addEventListener("click", function () {
      const answerId = button.getAttribute("aria-controls");
      const answer = document.getElementById(answerId);
      const willOpen = button.getAttribute("aria-expanded") !== "true";

      button.setAttribute("aria-expanded", String(willOpen));
      answer.classList.toggle("open", willOpen);
    });
  });

  const year = document.querySelector("[data-current-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  const form = document.getElementById("schedule-form");
  if (!form) return;

  const rows = document.getElementById("availability-rows");
  const addButton = document.getElementById("add-availability");
  const status = document.getElementById("form-status");

  function setMinimumDate(input) {
    const today = new Date();
    const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
      .toISOString()
      .split("T")[0];
    input.min = localDate;
  }

  function wireRow(row) {
    const dateInput = row.querySelector('input[type="date"]');
    const removeButton = row.querySelector(".remove-availability");
    setMinimumDate(dateInput);

    removeButton.addEventListener("click", function () {
      if (rows.children.length === 1) {
        row.querySelectorAll("input").forEach(function (input) {
          input.value = "";
        });
        return;
      }
      row.remove();
    });
  }

  rows.querySelectorAll(".availability-row").forEach(wireRow);

  addButton.addEventListener("click", function () {
    const row = document.createElement("div");
    row.className = "availability-row";
    row.innerHTML =
      '<input type="date" aria-label="Available date" required>' +
      '<input type="time" aria-label="Available time" required>' +
      '<button class="remove-availability" type="button" aria-label="Remove this availability">Remove</button>';
    rows.appendChild(row);
    wireRow(row);
  });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const submitButton = form.querySelector('button[type="submit"]');
    const availability = Array.from(rows.querySelectorAll(".availability-row"))
      .map(function (row) {
        const date = row.querySelector('input[type="date"]').value;
        const time = row.querySelector('input[type="time"]').value;
        return date && time ? date + " at " + time : "";
      })
      .filter(Boolean);

    if (!availability.length) {
      status.textContent = "Please add at least one date and time that works for you.";
      status.classList.add("visible");
      return;
    }

    const data = new FormData(form);
    data.append("dates", availability.join(", "));
    data.append("dateTimeEntries", availability.join(", "));

    submitButton.disabled = true;
    submitButton.textContent = "Sending…";
    status.classList.remove("visible");

    try {
      await fetch(
        "https://script.google.com/macros/s/AKfycbxril2msGgfiy69c49yxr5d7RcJX1wXmmWNdli7AcxJo7qk4pDAQmS4LOh79f6XKGbE2Q/exec",
        { method: "POST", body: data, mode: "no-cors" }
      );

      const name = data.get("name");
      status.textContent =
        "Thank you, " +
        name +
        "! Your request has been sent. Sarah will follow up to confirm the session.";
      status.classList.add("visible");
      form.reset();
      while (rows.children.length > 1) rows.lastElementChild.remove();
    } catch (error) {
      status.textContent =
        "The form could not send just now. Please try again, or contact Sarah directly.";
      status.classList.add("visible");
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Send scheduling request";
    }
  });
})();
