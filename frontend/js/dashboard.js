(async function init() {
  renderNav("farmer");

  // quick action icons + arrows
  document.getElementById("qa1").innerHTML = icon("calendar", "#2F8F46");
  document.getElementById("qa2").innerHTML = icon("check", "#3866C6");
  document.getElementById("qa3").innerHTML = icon("shield", "#C6773A");
  ["qa1arrow", "qa2arrow", "qa3arrow"].forEach((id) => {
    document.getElementById(id).innerHTML = icon("arrow");
  });

  // greeting by time of day
  const hour = new Date().getHours();
  const timeGreeting = hour < 12 ? "GOOD MORNING" : hour < 17 ? "GOOD AFTERNOON" : "GOOD EVENING";
  const farmer = Auth.getFarmer();
  document.getElementById("greeting").textContent = farmer
    ? `${timeGreeting}, ${farmer.name.split(" ")[0].toUpperCase()}`
    : `${timeGreeting}, FARMER`;

  if (!Auth.isLoggedIn()) {
    document.getElementById("ctaBook").textContent = "Get started";
    document.getElementById("ctaBook").href = "register.html";
    document.getElementById("ctaStatus").textContent = "I already have an account";
    document.getElementById("ctaStatus").href = "login.html";
  }

  const statCards = document.getElementById("statCards");
  statCards.innerHTML = `
    <div class="stat-card"><div class="chip mint">${icon("clock", "#1B5E33")}</div>
      <div class="stat-label">Today's queue</div>
      <div class="stat-value">—</div><div class="stat-foot muted">Loading…</div></div>
    <div class="stat-card"><div class="chip peach">${icon("pin", "#C6773A")}</div>
      <div class="stat-label">Procurement centre</div>
      <div class="stat-value">—</div><div class="stat-foot muted">Loading…</div></div>
    <div class="stat-card"><div class="chip blue">${icon("check", "#3866C6")}</div>
      <div class="stat-label">Your status</div>
      <div class="stat-value">—</div><div class="stat-foot muted">Loading…</div></div>
  `;
  const cards = statCards.querySelectorAll(".stat-card");

  try {
    const centers = await Api.getCenters();
    if (!centers.length) {
      cards[0].querySelector(".stat-value").textContent = "No centres yet";
      cards[0].querySelector(".stat-foot").textContent = "Ask an admin to add one";
      cards[1].querySelector(".stat-value").textContent = "—";
      cards[1].querySelector(".stat-foot").textContent = "No centre registered";
    } else {
      const savedId = localStorage.getItem("agriq_center_id");
      const center = centers.find((c) => c._id === savedId) || centers[0];

      cards[1].querySelector(".stat-value").textContent = center.name;
      cards[1].querySelector(".stat-foot").textContent = center.location;
      cards[1].querySelector(".stat-foot").classList.add("muted");

      const slot = await Api.getSlots(center._id, todayStr());
      cards[0].querySelector(".stat-value").textContent = `${slot.bookedCount}/${slot.capacity}`;
      cards[0].querySelector(".stat-foot").textContent =
        slot.available > 0 ? `${slot.available} slots still open today` : "Fully booked for today";
      cards[0].querySelector(".stat-foot").classList.remove("muted");

      const currentQueue = await Api.getCurrentQueue(center._id);
      if (currentQueue.current) {
        document.getElementById("queueLine1").textContent = "Now serving";
        document.getElementById("queueLine2").textContent = `Token #${currentQueue.current.tokenNumber}`;
      } else {
        document.getElementById("queueLine1").textContent = "Queue is quiet";
        document.getElementById("queueLine2").textContent = "No one checked in yet";
      }
    }
  } catch (err) {
    cards[0].querySelector(".stat-foot").textContent = "Couldn't load";
    cards[1].querySelector(".stat-foot").textContent = "Couldn't load";
  }

  // your status card
  const bookingId = localStorage.getItem("agriq_booking_id");
  const statusCard = cards[2];
  if (!bookingId) {
    statusCard.querySelector(".stat-value").textContent = "Not booked";
    statusCard.querySelector(".stat-foot").textContent = "Choose a slot to begin";
    statusCard.querySelector(".stat-foot").classList.add("muted");
  } else {
    try {
      const booking = await Api.getBooking(bookingId);
      statusCard.querySelector(".stat-value").textContent = booking.status;
      statusCard.querySelector(".stat-foot").textContent = `Token #${booking.tokenNumber}`;
      statusCard.querySelector(".stat-foot").classList.remove("muted");
    } catch {
      statusCard.querySelector(".stat-value").textContent = "Not booked";
      statusCard.querySelector(".stat-foot").textContent = "Choose a slot to begin";
      statusCard.querySelector(".stat-foot").classList.add("muted");
    }
  }
})();
