renderNav(null);

if (Auth.isLoggedIn()) {
  window.location.href = "index.html";
}

const alertBox = document.getElementById("alertBox");

const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("submitBtn");
    btn.disabled = true;
    btn.textContent = "Logging in…";
    try {
      const data = await Api.login({
        phone: document.getElementById("phone").value.trim(),
        password: document.getElementById("password").value,
      });
      Auth.setSession({ _id: data._id, name: data.name, phone: data.phone }, data.token);
      window.location.href = "index.html";
    } catch (err) {
      showAlert(alertBox, err.message);
      btn.disabled = false;
      btn.textContent = "Log in";
    }
  });
}

const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("submitBtn");
    btn.disabled = true;
    btn.textContent = "Creating account…";
    try {
      const data = await Api.register({
        name: document.getElementById("name").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        password: document.getElementById("password").value,
        village: document.getElementById("village").value.trim(),
        cropType: document.getElementById("cropType").value.trim(),
      });
      Auth.setSession(
        { _id: data._id, name: data.name, phone: data.phone, village: data.village, cropType: data.cropType },
        data.token
      );
      window.location.href = "index.html";
    } catch (err) {
      showAlert(alertBox, err.message);
      btn.disabled = false;
      btn.textContent = "Create account";
    }
  });
}
