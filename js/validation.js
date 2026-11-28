/**
 * js/validation.js
 * Implements validation rules across all forms.
 */

const Validator = {
  isRequired(value) {
    return typeof value === "string" && value.trim().length > 0;
  },

  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  },

  isStrongPassword(password) {
    const strongRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
    return strongRegex.test(password);
  },

  passwordsMatch(password, confirmPassword) {
    return password === confirmPassword && password.length > 0;
  },

  isValidMalaysianPhone(phone) {
    const phoneRegex = /^01[0-9]{8,9}$/;
    return phoneRegex.test(phone.trim());
  },

  isFutureOrToday(dateString) {
    if (!dateString) return false;
    const selectedDate = new Date(dateString + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selectedDate >= today;
  },

  isWithinRange(num, min, max) {
    return Number.isInteger(num) && num >= min && num <= max;
  },

  setFieldError(errorElementId, message) {
    const el = document.getElementById(errorElementId);
    if (el) {
      el.textContent = message;
    }
  }
};