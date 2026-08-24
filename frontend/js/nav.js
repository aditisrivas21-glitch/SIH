function renderNav(active) {
  const farmer = Auth.getFarmer();
  const loggedIn = Auth.isLoggedIn();

  const rightSide = loggedIn
    ? `
      <span class="farmer-name">${farmer?.name ? "Hi, " + farmer.name.split(" ")[0] : ""}</span>
      <button class="icon-btn" id="logoutBtn" title="Log out">
        ${icon("logout")}
      </button>
    `
    : `
      <a href="login.html" class="link-btn">Log in</a>
      <a href="register.html" class="btn btn-primary btn-sm">Get started</a>
    `;

  const nav = document.getElementById("nav-root");
  nav.innerHTML = `
    <header class="topbar">
      <a href="index.html" class="brand">
        <span class="leaf">${icon("leaf")}</span> AgriQ
      </a>
      <div class="toggle-pill">
        <a href="index.html" class="toggle-btn ${active === "farmer" ? "active" : ""}">${icon("user")} Farmer</a>
        <a href="centre.html" class="toggle-btn ${active === "centre" ? "active" : ""}">${icon("shield")} Centre</a>
      </div>
      <div class="topbar-right">
        ${rightSide}
        <button class="icon-btn" title="Notifications">
          ${icon("bell")}
          <span class="dot"></span>
        </button>
      </div>
    </header>
  `;

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      Auth.clear();
      window.location.href = "index.html";
    });
  }
}

// Minimal inline icon set (stroke-based, matches the app's line-icon style)
function icon(name, color = "currentColor") {
  const icons = {
    leaf: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12c0-5 4-8 9-8h5v5c0 5-4 8-9 8H5v-5z" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path d="M5 19c4-4 8-6.5 14-12" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    user: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="3.6" stroke="${color}" stroke-width="1.8"/><path d="M4.5 20c1.6-4 4.4-6 7.5-6s5.9 2 7.5 6" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    shield: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" stroke="${color}" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 12l2 2 4-4" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    bell: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 10a6 6 0 1112 0c0 4 1.5 5.5 2 6H4c.5-.5 2-2 2-6z" stroke="${color}" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.5 19a2.5 2.5 0 005 0" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    logout: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M15 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2h7a2 2 0 002-2v-2" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 12h11m0 0l-3-3m3 3l-3 3" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    clock: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.5" stroke="${color}" stroke-width="1.8"/><path d="M12 7.5V12l3 2" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    pin: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 21s7-6.2 7-11.5A7 7 0 105 9.5C5 14.8 12 21 12 21z" stroke="${color}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="9.5" r="2.4" stroke="${color}" stroke-width="1.8"/></svg>`,
    check: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.5" stroke="${color}" stroke-width="1.8"/><path d="M8.5 12.3l2.3 2.3 4.7-5" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    calendar: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5" stroke="${color}" stroke-width="1.8"/><path d="M4 9.5h16M8 3.5v3M16 3.5v3" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    bolt: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M13 3L5 13.5h5.5L10 21l8-11h-5.5L13 3z" stroke="${color}" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    arrow: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0l-5-5m5 5l-5 5" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    empty: `<svg width="44" height="44" viewBox="0 0 24 24" fill="none"><rect x="4" y="7" width="16" height="12" rx="2.5" stroke="${color}" stroke-width="1.6"/><path d="M4 11h16M9 4.5v3M15 4.5v3" stroke="${color}" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  };
  return icons[name] || "";
}
