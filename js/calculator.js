/**
 * js/calculator.js
 * Multi-variable Penang War Museum Ticket & Guided Experience Calculator
 * with MySQL database persistence via api/book.php.
 */

const PRICING_TABLE = {
  mykad: { adult: 22.0, child: 12.0, senior: 15.0, infant: 0.0 },
  international: { adult: 38.0, child: 20.0, senior: 28.0, infant: 0.0 }
};

const ADDON_RATES = {
  guidedTour: 15.0,
  nightTour: 25.0,
  audioUnit: 8.0
};

const TAX_RATE = 0.06;

function formatRM(amount) {
  return `RM ${amount.toFixed(2)}`;
}

function calculateBookingTotal() {
  const visitDate = document.getElementById("visitDate").value;
  const visitorType = document.getElementById("visitorType").value;

  const qtyAdult = parseInt(document.getElementById("qtyAdult").value, 10) || 0;
  const qtyChild = parseInt(document.getElementById("qtyChild").value, 10) || 0;
  const qtySenior = parseInt(document.getElementById("qtySenior").value, 10) || 0;
  const qtyInfant = parseInt(document.getElementById("qtyInfant").value, 10) || 0;

  const hasGuidedTour = document.getElementById("addonGuided").checked;
  const hasNightTour = document.getElementById("addonNight").checked;
  const qtyAudio = parseInt(document.getElementById("qtyAudio").value, 10) || 0;
  const promoCode = document.getElementById("promoCode").value.trim().toUpperCase();

  const totalPaidVisitors = qtyAdult + qtyChild + qtySenior;
  const totalAllVisitors = totalPaidVisitors + qtyInfant;

  let isValid = true;

  if (!Validator.isFutureOrToday(visitDate)) {
    Validator.setFieldError("errVisitDate", "Please select today or a future visit date.");
    isValid = false;
  } else {
    Validator.setFieldError("errVisitDate", "");
  }

  if (
    !Validator.isWithinRange(qtyAdult, 0, 50) ||
    !Validator.isWithinRange(qtyChild, 0, 50) ||
    !Validator.isWithinRange(qtySenior, 0, 50) ||
    !Validator.isWithinRange(qtyInfant, 0, 50) ||
    totalAllVisitors < 1
  ) {
    Validator.setFieldError("errVisitors", "Please enter at least 1 valid visitor (0–50 per tier).");
    isValid = false;
  } else {
    Validator.setFieldError("errVisitors", "");
  }

  if (!Validator.isWithinRange(qtyAudio, 0, totalAllVisitors)) {
    Validator.setFieldError(
      "errAudio",
      `Audio guide units (0–${totalAllVisitors}) cannot exceed total visitors.`
    );
    isValid = false;
  } else {
    Validator.setFieldError("errAudio", "");
  }

  if (!isValid) return null;

  const rates = PRICING_TABLE[visitorType];
  const baseTicketCost =
    qtyAdult * rates.adult +
    qtyChild * rates.child +
    qtySenior * rates.senior +
    qtyInfant * rates.infant;

  let addonsCost = 0;
  if (hasGuidedTour) addonsCost += totalAllVisitors * ADDON_RATES.guidedTour;
  if (hasNightTour) addonsCost += totalAllVisitors * ADDON_RATES.nightTour;
  addonsCost += qtyAudio * ADDON_RATES.audioUnit;

  const groupDiscount = totalPaidVisitors >= 10 ? baseTicketCost * 0.1 : 0;

  const promoFeedback = document.getElementById("promoFeedback");
  let promoDiscount = 0;

  if (promoCode.length > 0) {
    if (promoCode === "WAR1941" || promoCode === "UMPSA26") {
      if (baseTicketCost + addonsCost >= 50) {
        promoDiscount = 10.0;
        promoFeedback.style.color = "#15803d";
        promoFeedback.textContent = `Promo code ${promoCode} applied (-RM 10.00).`;
      } else {
        promoFeedback.style.color = "#b91c1c";
        promoFeedback.textContent = "Minimum spend of RM 50.00 required for promo code.";
      }
    } else {
      promoFeedback.style.color = "#b91c1c";
      promoFeedback.textContent = "Invalid promo code. Try WAR1941 or UMPSA26.";
    }
  } else {
    promoFeedback.textContent = "";
  }

  const discountedSubtotal = Math.max(0, baseTicketCost + addonsCost - groupDiscount - promoDiscount);
  const sstTax = discountedSubtotal * TAX_RATE;
  const grandTotal = discountedSubtotal + sstTax;

  document.getElementById("outBaseTickets").textContent = formatRM(baseTicketCost);
  document.getElementById("outAddons").textContent = formatRM(addonsCost);
  document.getElementById("outGroupDiscount").textContent = `- ${formatRM(groupDiscount)}`;
  document.getElementById("outPromoDiscount").textContent = `- ${formatRM(promoDiscount)}`;
  document.getElementById("outSubtotal").textContent = formatRM(discountedSubtotal);
  document.getElementById("outTax").textContent = formatRM(sstTax);
  document.getElementById("outGrandTotal").textContent = formatRM(grandTotal);

  return {
    visitDate,
    visitorType,
    totalAllVisitors,
    grandTotalNumeric: Number(grandTotal.toFixed(2)),
    grandTotalFormatted: formatRM(grandTotal)
  };
}

document.addEventListener("DOMContentLoaded", () => {
  const bookingForm = document.getElementById("bookingForm");
  if (!bookingForm) return;

  const visitDateInput = document.getElementById("visitDate");
  if (visitDateInput) {
    const todayStr = new Date().toISOString().split("T")[0];
    visitDateInput.setAttribute("min", todayStr);
    visitDateInput.value = todayStr;
  }

  document.getElementById("calcBtn").addEventListener("click", () => {
    calculateBookingTotal();
  });

  document.getElementById("resetBtn").addEventListener("click", () => {
    bookingForm.reset();
    document.getElementById("promoFeedback").textContent = "";
    document.getElementById("bookingConfirmation").style.display = "none";
    ["outBaseTickets", "outAddons", "outSubtotal", "outTax", "outGrandTotal"].forEach((id) => {
      document.getElementById(id).textContent = "RM 0.00";
    });
    ["outGroupDiscount", "outPromoDiscount"].forEach((id) => {
      document.getElementById(id).textContent = "- RM 0.00";
    });
  });

  bookingForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const summary = calculateBookingTotal();
    if (!summary) return;

    const currentUser = getCurrentUser();
    const confirmationBox = document.getElementById("bookingConfirmation");
    const confirmBtn = document.getElementById("confirmBookingBtn");

    confirmBtn.disabled = true;
    confirmBtn.textContent = "Saving Reservation...";

    try {
      const response = await fetch("api/book.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser ? currentUser.id : 0,
          visitDate: summary.visitDate,
          visitorType: summary.visitorType,
          totalVisitors: summary.totalAllVisitors,
          grandTotal: summary.grandTotalNumeric
        })
      });

      const result = await response.json();

      confirmationBox.style.display = "block";
      if (response.ok && result.success) {
        confirmationBox.className = "alert-banner alert-success";
        confirmationBox.innerHTML = `
          <strong>Your booking is confirmed!</strong><br>
          Reference ID: <strong>${result.refNumber}</strong><br>
          Visitor: ${result.fullName || (currentUser ? currentUser.fullName : "Guest")} (${summary.totalAllVisitors} pax)<br>
          Visit Date: ${summary.visitDate} | Total Payable: <strong>${summary.grandTotalFormatted}</strong>
        `;
      } else {
        confirmationBox.className = "alert-banner alert-error";
        confirmationBox.textContent = result.message || "Could not save reservation. Please log in again.";
      }
    } catch (error) {
      confirmationBox.style.display = "block";
      confirmationBox.className = "alert-banner alert-error";
      confirmationBox.textContent = "Server error. Make sure Apache and MySQL are running in XAMPP.";
    } finally {
      confirmBtn.disabled = false;
      confirmBtn.textContent = "Confirm Reservation";
    }
  });
});