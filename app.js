const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwEi_H1cNM4ETfwtAVD4lLtfVW1qNejh9_oHleUT9hWyt1NYhwIYwgonqHVPrkQhYGn/exec";

// Auto-generate 180x180 PNG Apple Touch Icon from icon.svg for iOS Safari
(function generateAppleTouchIcon() {
  const img = new Image();
  img.onload = function () {
    const canvas = document.createElement("canvas");
    canvas.width = 180;
    canvas.height = 180;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, 180, 180);
    const pngDataUrl = canvas.toDataURL("image/png");
    const link = document.getElementById("apple-touch-icon");
    if (link) link.href = pngDataUrl;
  };
  img.src = "./icon.svg";
})();

// Register Service Worker for PWA offline support
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((err) => {
      console.error("Service Worker registration failed:", err);
    });
  });
}

// Show or hide Accommodation details based on dropdown selection
function toggleAccommodation() {
  const isYes = document.getElementById("accommodation").value === "Yes";
  const details = document.getElementById("accommodationDetails");

  details.style.display = isYes ? "block" : "none";

  // Toggle required attribute dynamically
  document.getElementById("eventCity").required = isYes;
  document.getElementById("accGuests").required = isYes;
  document.getElementById("checkIn").required = isYes;
  document.getElementById("checkOut").required = isYes;
}

// Handle RSVP form submission
document.getElementById("rsvpForm").addEventListener("submit", async function (e) {
  e.preventDefault();

  const selectedEvents = Array.from(
    document.querySelectorAll('input[name="event"]:checked')
  ).map((cb) => cb.value);

  const status = document.getElementById("status");
  if (selectedEvents.length === 0) {
    status.style.color = "#c0392b";
    status.textContent = "Please select at least one event to attend.";
    return;
  }

  const btn = document.getElementById("submitBtn");
  btn.disabled = true;
  btn.textContent = "Sending RSVP...";
  status.textContent = "";

  const guestName = document.getElementById("guestName").value.trim();
  const isYes = document.getElementById("accommodation").value === "Yes";

  const payload = {
    guestName: guestName,
    eventsAttending: selectedEvents.join(", "),
    totalGuests: document.getElementById("totalGuests").value,
    accommodation: isYes ? "Yes" : "No",
    eventCity: isYes ? document.getElementById("eventCity").value : "",
    accGuests: isYes ? document.getElementById("accGuests").value : "",
    checkIn: isYes ? document.getElementById("checkIn").value : "",
    checkOut: isYes ? document.getElementById("checkOut").value : ""
  };

  try {
    await fetch(SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    status.style.color = "#547362";
    status.textContent = "Thank you! Your RSVP has been saved.";
    document.getElementById("rsvpForm").reset();
    toggleAccommodation(); // Re-hide accommodation fields after reset
  } catch (error) {
    status.style.color = "#c0392b";
    status.textContent = "Network error. Please check your connection and try again.";
  } finally {
    btn.disabled = false;
    btn.textContent = "Submit RSVP";
  }
});

// Generate and download .ics calendar invite
function downloadICS(type) {
  const events = {
    wedding: {
      title: "Wedding: Rasmi & Faheema",
      start: "20270110T060000Z", // Jan 10, 2027, 11:30 AM IST
      end: "20270110T090000Z",   // Jan 10, 2027, 2:30 PM IST
      location: "P.L.A Alamelu Mahal, Thanjavur Bypass Road, Thanjavur",
      description: "Mr. Mohamed Thaiyoub & Mrs. Munawara Begum cordially invite you to the Wedding of Rasmi and Faheema."
    },
    reception: {
      title: "Reception: Rasmi & Faheema",
      start: "20270112T063000Z", // Jan 12, 2027, 12:00 PM IST
      end: "20270112T093000Z",   // Jan 12, 2027, 3:00 PM IST
      location: "Geo Palace Marriage Hall, Pudukkottai",
      description: "Mr. Mohamed Thaiyoub & Mrs. Munawara Begum cordially invite you to the Reception of Rasmi and Faheema."
    }
  };

  const ev = events[type];
  if (!ev) return;

  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Rasmi & Faheema Wedding//EN",
    "BEGIN:VEVENT",
    `UID:${type}-2027-rasmi-faheema@github.io`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
    `DTSTART:${ev.start}`,
    `DTEND:${ev.end}`,
    `SUMMARY:${ev.title}`,
    `LOCATION:${ev.location}`,
    `DESCRIPTION:${ev.description}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    "DESCRIPTION:Reminder",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Rasmi-Faheema-${type}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Live Countdown Timer to Wedding (Jan 10, 2027, 11:30 AM IST)
(function startCountdown() {
  const weddingDate = new Date("2027-01-10T11:30:00+05:30").getTime();
  const container = document.getElementById("countdown");
  if (!container) return;

  function updateTimer() {
    const now = Date.now();
    const diff = weddingDate - now;

    if (diff <= 0) {
      container.innerHTML =
        '<div class="countdown-live">Celebrating Rasmi & Faheema!</div>';
      clearInterval(timerInterval);
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    document.getElementById("days").textContent = String(days).padStart(2, "0");
    document.getElementById("hours").textContent = String(hours).padStart(2, "0");
    document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
    document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
  }

  updateTimer();
  const timerInterval = setInterval(updateTimer, 1000);
})();

// Share invitation details & live app link on WhatsApp
function shareOnWhatsApp() {
  const appUrl = window.location.href;
  const message = [
    "*Mr. Mohamed Thaiyoub & Mrs. Munawara Begum*",
    "cordially invite you to celebrate the wedding of",
    "",
    "*Rasmi & Faheema*",
    "",
    "*Wedding:* Sun, Jan 10, 2027 at 11:30 AM",
    "P.L.A Alamelu Mahal, Thanjavur Bypass Road, Thanjavur",
    "",
    "*Reception:* Tue, Jan 12, 2027 at 12:00 PM",
    "Geo Palace Marriage Hall, Pudukkottai",
    "",
    "Please confirm your presence here:",
    appUrl
  ].join("\n");

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, "_blank", "noopener");
}
