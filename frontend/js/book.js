renderNav("farmer");

if (!Auth.isLoggedIn()) {
  window.location.href = "login.html?next=book";
}

let centers = [];
let selectedCenter = null;
const dateInput = document.getElementById("dateInput");
dateInput.value = todayStr();
dateInput.min = todayStr();

async function loadCenters() {
  const grid = document.getElementById("centerGrid");
  grid.innerHTML = `<p style="color:var(--muted);">Loading centres…</p>`;
  try {
    centers = await Api.getCenters();
    if (!centers.length) {
      grid.innerHTML = `<p style="color:var(--muted);">No procurement centres are registered yet. Ask an admin to add one from the Centre view.</p>`;
      return;
    }
    grid.innerHTML = "";
    centers.forEach((c) => {
      const card = document.createElement("div");
      card.className = "center-card";
      card.innerHTML = `
        <h3>${c.name}</h3>
        <div class="loc">${icon("pin", "#7B8B80")} ${c.location}</div>
        <div class="cap">Daily capacity: ${c.dailyCapacity}</div>
      `;
      card.addEventListener("click", () => selectCenter(c, card));
      grid.appendChild(card);
    });
  } catch (err) {
    grid.innerHTML = `<p style="color:var(--danger);">${err.message}</p>`;
  }
}

function selectCenter(center, cardEl) {
  selectedCenter = center;
  document.querySelectorAll(".center-card").forEach((el) => el.classList.remove("selected"));
  cardEl.classList.add("selected");
  document.getElementById("bookingPanel").style.display = "block";
  document.getElementById("tokenResult").innerHTML = "";
  loadSlot();
}

async function loadSlot() {
  if (!selectedCenter) return;
  const slotInfo = document.getElementById("slotInfo");
  slotInfo.innerHTML = `<p style="color:var(--muted); margin-top:16px;">Checking availability…</p>`;
  try {
    const slot = await Api.getSlots(selectedCenter._id, dateInput.value);
    slotInfo.innerHTML = `
      <div class="slot-summary">
        <div class="slot-avail">
          <div><div class="slot-num">${slot.available}</div><div class="slot-num-label">Available</div></div>
          <div><div class="slot-num">${slot.bookedCount}</div><div class="slot-num-label">Booked</div></div>
          <div><div class="slot-num">${slot.capacity}</div><div class="slot-num-label">Capacity</div></div>
        </div>
        <button class="btn btn-primary" id="bookBtn" ${slot.available <= 0 ? "disabled" : ""}>
          ${slot.available <= 0 ? "Slot full" : "Reserve my token"}
        </button>
      </div>
    `;
    const bookBtn = document.getElementById("bookBtn");
    if (bookBtn && !bookBtn.disabled) {
      bookBtn.addEventListener("click", () => book(slot._id, bookBtn));
    }
  } catch (err) {
    slotInfo.innerHTML = `<p style="color:var(--danger); margin-top:16px;">${err.message}</p>`;
  }
}

async function book(slotId, btn) {
  btn.disabled = true;
  btn.textContent = "Booking…";
  try {
    const booking = await Api.createBooking(slotId);
    localStorage.setItem("agriq_booking_id", booking._id);
    localStorage.setItem("agriq_center_id", selectedCenter._id);
    document.getElementById("tokenResult").innerHTML = `
      <div class="token-card">
        <div class="token-label">Your token number</div>
        <div class="token-num">#${booking.tokenNumber}</div>
        <div class="token-label">at ${selectedCenter.name}</div>
      </div>
      <div style="text-align:center; margin-top:18px;">
        <a href="status.html" class="btn btn-primary">Track this token</a>
      </div>
    `;
    loadSlot();
  } catch (err) {
    btn.disabled = false;
    btn.textContent = "Reserve my token";
    alert(err.message);
  }
}

dateInput.addEventListener("change", loadSlot);
loadCenters();
