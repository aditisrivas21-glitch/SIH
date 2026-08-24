renderNav("farmer");

const STEPS = ["Booked", "Checked-in", "Procured", "Payment Initiated", "Paid"];
const STEP_COPY = {
  Booked: "Your token has been reserved.",
  "Checked-in": "You're checked in at the centre.",
  Procured: "Your produce has been procured.",
  "Payment Initiated": "Payment is on its way.",
  Paid: "Payment complete. All done!",
};

const root = document.getElementById("statusRoot");

async function render() {
  const bookingId = localStorage.getItem("agriq_booking_id");
  if (!bookingId) {
    root.innerHTML = `
      <div class="empty-state">
        ${icon("empty", "#7B8B80")}
        <p>You don't have an active booking yet.</p>
        <div style="margin-top:14px;"><a href="book.html" class="btn btn-primary">Book a slot</a></div>
      </div>`;
    return;
  }

  try {
    const booking = await Api.getBooking(bookingId);

    if (booking.status === "Cancelled") {
      root.innerHTML = `
        <div class="empty-state">
          ${icon("empty", "#D14343")}
          <p>This booking was cancelled.</p>
          <div style="margin-top:14px;"><a href="book.html" class="btn btn-primary">Book a new slot</a></div>
        </div>`;
      return;
    }

    const currentIdx = STEPS.indexOf(booking.status);
    const timelineHtml = STEPS.map((step, i) => {
      const state = i < currentIdx ? "done" : i === currentIdx ? "current" : "";
      return `
        <div class="tl-step">
          <div class="tl-dot-col">
            <div class="tl-dot ${state}"></div>
            ${i < STEPS.length - 1 ? `<div class="tl-line ${i < currentIdx ? "done" : ""}"></div>` : ""}
          </div>
          <div class="tl-content">
            <h3>${step}</h3>
            <p>${STEP_COPY[step]}</p>
          </div>
        </div>`;
    }).join("");

    let queueLine = "";
    if (booking.centerId?._id || booking.centerId) {
      const centerId = booking.centerId._id || booking.centerId;
      try {
        const q = await Api.getCurrentQueue(centerId);
        if (booking.status === "Checked-in" && q.current) {
          queueLine = q.current._id === booking._id
            ? `<p style="color:var(--green); font-weight:600; margin-top:10px;">You're being served right now.</p>`
            : `<p style="color:var(--muted); margin-top:10px;">Centre is currently serving token #${q.current.tokenNumber}.</p>`;
        }
      } catch { /* queue endpoint optional */ }
    }

    root.innerHTML = `
      <div class="queue-card" style="margin-bottom:24px;">
        <div class="queue-current">
          <div>
            <div class="stat-label">Token number</div>
            <div class="serving-token">#${booking.tokenNumber}</div>
            ${queueLine}
          </div>
          <span class="${statusBadgeClass(booking.status)}">${booking.status}</span>
        </div>
      </div>
      <div class="queue-card">
        <div class="timeline">${timelineHtml}</div>
      </div>
    `;
  } catch (err) {
    root.innerHTML = `<p style="color:var(--danger);">${err.message}</p>`;
  }
}

render();
setInterval(render, 15000);
