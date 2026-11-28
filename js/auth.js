/**
 * js/auth.js
 * Connects registration and login forms to PHP/MySQL backend endpoints
 * and manages active browser session state and route protection.
 */

const SESSION_KEY = "pwm_active_user";

function getCurrentUser() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
}

function initNavigation() {
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      navMenu.classList.toggle("open");
    });
  }

  const authNavArea = document.getElementById("authNavArea");
  const currentUser = getCurrentUser();

  if (authNavArea) {
    if (currentUser) {
      authNavArea.innerHTML = `
        <span class="user-badge">Welcome, ${currentUser.fullName}</span>
        <button type="button" id="logoutBtn" class="btn btn-danger">Logout</button>
      `;
      document.getElementById("logoutBtn").addEventListener("click", () => {
        sessionStorage.removeItem(SESSION_KEY);
        window.location.href = "login.html";
      });
    } else {
      authNavArea.innerHTML = `<a href="login.html">Login / Register</a>`;
    }
  }
}

function initRegistrationForm() {
  const form = document.getElementById("registerForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const fullName = document.getElementById("regName").value;
    const email = document.getElementById("regEmail").value;
    const phone = document.getElementById("regPhone").value;
    const nationality = document.getElementById("regNationality").value;
    const password = document.getElementById("regPassword").value;
    const confirmPassword = document.getElementById("regConfirmPassword").value;
    const feedback = document.getElementById("regFeedback");
    const submitBtn = form.querySelector('button[type="submit"]');

    let isValid = true;

    if (!Validator.isRequired(fullName)) {
      Validator.setFieldError("errRegName", "Full name is required.");
      isValid = false;
    } else {
      Validator.setFieldError("errRegName", "");
    }

    if (!Validator.isValidEmail(email)) {
      Validator.setFieldError("errRegEmail", "Enter a valid email address (e.g., visitor@example.com).");
      isValid = false;
    } else {
      Validator.setFieldError("errRegEmail", "");
    }

    if (!Validator.isValidMalaysianPhone(phone)) {
      Validator.setFieldError("errRegPhone", "Enter a valid Malaysian mobile number (10–11 digits starting with 01).");
      isValid = false;
    } else {
      Validator.setFieldError("errRegPhone", "");
    }

    if (!Validator.isStrongPassword(password)) {
      Validator.setFieldError(
        "errRegPassword",
        "Password must be at least 8 characters with uppercase, lowercase, number, and symbol."
      );
      isValid = false;
    } else {
      Validator.setFieldError("errRegPassword", "");
    }

    if (!Validator.passwordsMatch(password, confirmPassword)) {
      Validator.setFieldError("errRegConfirmPassword", "Passwords do not match.");
      isValid = false;
    } else {
      Validator.setFieldError("errRegConfirmPassword", "");
    }

    if (!isValid) return;

    submitBtn.disabled = true;
    submitBtn.textContent = "Creating Account...";

    try {
      const response = await fetch("api/register.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          nationality,
          password
        })
      });

      const result = await response.json();

      feedback.style.display = "block";
      if (response.ok && result.success) {
        feedback.className = "alert-banner alert-success";
        feedback.textContent = result.message;
        form.reset();
        setTimeout(() => {
          window.location.href = "login.html";
        }, 1500);
      } else {
        feedback.className = "alert-banner alert-error";
        feedback.textContent = result.message || "Registration failed. Please try again.";
      }
    } catch (error) {
      feedback.style.display = "block";
      feedback.className = "alert-banner alert-error";
      feedback.textContent = "Server error. Make sure Apache and MySQL are running in XAMPP.";
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Register Account";
    }
  });
}

function initLoginForm() {
  const form = document.getElementById("loginForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;
    const feedback = document.getElementById("loginFeedback");
    const submitBtn = form.querySelector('button[type="submit"]');

    let isValid = true;

    if (!Validator.isValidEmail(email)) {
      Validator.setFieldError("errLoginEmail", "Please enter a valid registered email.");
      isValid = false;
    } else {
      Validator.setFieldError("errLoginEmail", "");
    }

    if (!Validator.isRequired(password)) {
      Validator.setFieldError("errLoginPassword", "Password cannot be empty.");
      isValid = false;
    } else {
      Validator.setFieldError("errLoginPassword", "");
    }

    if (!isValid) return;

    submitBtn.disabled = true;
    submitBtn.textContent = "Logging In...";

    try {
      const response = await fetch("api/login.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password
        })
      });

      const result = await response.json();

      feedback.style.display = "block";
      if (response.ok && result.success) {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(result.user));
        feedback.className = "alert-banner alert-success";
        feedback.textContent = result.message;

        setTimeout(() => {
          window.location.href = "booking.html";
        }, 1000);
      } else {
        feedback.className = "alert-banner alert-error";
        feedback.textContent = result.message || "Invalid email or password.";
      }
    } catch (error) {
      feedback.style.display = "block";
      feedback.className = "alert-banner alert-error";
      feedback.textContent = "Server error. Make sure Apache and MySQL are running in XAMPP.";
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Log In";
    }
  });
}

function enforceBookingAccessControl() {
  const authGuard = document.getElementById("authGuard");
  const bookingSection = document.getElementById("bookingSection");
  if (!authGuard || !bookingSection) return;

  const currentUser = getCurrentUser();
  if (!currentUser) {
    authGuard.style.display = "block";
    bookingSection.style.display = "none";
  } else {
    authGuard.style.display = "none";
    bookingSection.style.display = "block";

    const visitorTypeSelect = document.getElementById("visitorType");
    if (visitorTypeSelect && currentUser.nationality) {
      visitorTypeSelect.value = currentUser.nationality;
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initRegistrationForm();
  initLoginForm();
  enforceBookingAccessControl();
});