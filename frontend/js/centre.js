renderNav("centre");

const select = document.getElementById("centerSelect");
const queueRoot = document.getElementById("queueRoot");
let centers = [];

async function loadCenters() {
  try {
    centers = await Api.getCenters();
    if (!centers.length) {
      select.innerHTML = `<option>No centres yet — add one below</option>`;
      queueRoot.innerHTML = "";
      return;
    }
    select.innerHTML = centers.map((c) => `<option value="${c._id}">${c.name} — ${c.location}</option>`).join("");
    const savedId = localStorage.getItem("agriq_admin_center_id");
    if (savedId && centers.some((c) => c._id === savedId)) select.value = savedId;
    renderQueue();
  } catch (err) {
    select.innerHTML = `<option>Couldn't load centres</option>`;
  }
}

async function renderQueue() {
  const centerId = select.value;
  if (!centerId) return;
  localStorage.setItem("agriq_admin_center_id", centerId);
  queueRoot.innerHTML = `<p style="color:var(--muted);">Loading queue…</p>`;
  try {
    const { current } = await Api.getCurrentQueue(centerId);
    queueRoot.innerHTML = `
      <div class="queue-card">
        <div class="queue-current">
          <div>
            <div class="stat-label">Now serving</div>
            ${
              current
                ? `<div class="serving-token">#${current.tokenNumber}</div>
                   <p style="color:var(--muted); margin-top:6px;">${current.farmerId?.name || "Farmer"} · ${current.farmerId?.phone || ""}</p>`
                : `<div class="serving-token" style="font-size:28px; color:var(--muted);">No one checked in</div>`
            }
          </div>
          <button class="btn btn-primary" id="nextBtn">Serve next</button>
        </div>
      </div>
    `;
    document.getElementById("nextBtn").addEventListener("click", advance);
  } catch (err) {
    queueRoot.innerHTML = `<p style="color:var(--danger);">${err.message}</p>`;
  }
}

async function advance(e) {
  const btn = e.target;
  btn.disabled = true;
  btn.textContent = "Working…";
  try {
    const result = await Api.advanceQueue(select.value);
    let msg = "";
    if (result.justProcured) msg += `<p style="color:var(--green); font-weight:600;">Token #${result.justProcured.tokenNumber} marked as procured.</p>`;
    if (result.next) {
      msg += `<p style="color:var(--muted); margin-top:4px;">Next up: token #${result.next.tokenNumber} (${result.next.farmerId?.name || "farmer"}) — check them in when they arrive.</p>`;
      if (result.next._id) {
        msg += `<button class="btn btn-outline btn-sm" style="margin-top:10px;" id="checkinBtn">Check in token #${result.next.tokenNumber}</button>`;
      }
    } else {
      msg += `<p style="color:var(--muted); margin-top:4px;">No one else is waiting.</p>`;
    }
    queueRoot.insertAdjacentHTML("beforeend", `<div class="queue-card" style="margin-top:16px;">${msg}</div>`);
    const checkinBtn = document.getElementById("checkinBtn");
    if (checkinBtn) {
      checkinBtn.addEventListener("click", async () => {
        checkinBtn.disabled = true;
        try {
          await Api.updateBookingStatus(result.next._id, "Checked-in");
          renderQueue();
        } catch (err) {
          alert(err.message);
        }
      });
    }
  } catch (err) {
    alert(err.message);
  } finally {
    renderQueue();
  }
}

document.getElementById("addCenterForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const alertBox = document.getElementById("centerAlert");
  try {
    await Api.createCenter({
      name: document.getElementById("cName").value.trim(),
      location: document.getElementById("cLocation").value.trim(),
      dailyCapacity: Number(document.getElementById("cCapacity").value) || 100,
    });
    document.getElementById("addCenterForm").reset();
    document.getElementById("cCapacity").value = 100;
    alertBox.className = "alert";
    loadCenters();
  } catch (err) {
    showAlert(alertBox, err.message);
  }
});

select.addEventListener("change", renderQueue);
loadCenters();
