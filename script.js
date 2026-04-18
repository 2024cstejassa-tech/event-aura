let currentUser = localStorage.getItem("user");

// LOGIN
function login() {
  fetch("http://localhost:3000/login", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      username: username.value,
      password: password.value
    })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      localStorage.setItem("user", username.value);
      window.location = "dashboard.html";
    } else {
      alert("Invalid login");
    }
  });
}

// SIGNUP
function signup() {
  fetch("http://localhost:3000/signup", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      username: username.value,
      password: password.value
    })
  })
  .then(res => res.json())
  .then(data => alert(data.msg));
}

// LOAD EVENTS
function loadEvents() {
  fetch("http://localhost:3000/events")
    .then(res => res.json())
    .then(events => {

      fetch(`http://localhost:3000/my-events/${currentUser}`)
        .then(res => res.json())
        .then(my => {

          const registered = my.map(e => e.event_id);
          const div = document.getElementById("events");
          div.innerHTML = "";

          events.forEach(e => {
            const isReg = registered.includes(e.event_id);

            div.innerHTML += `
              <div class="card">
                <img src="${e.image}">
                <h3>${e.event_name}</h3>
                <p>${e.date} | ${e.time}</p>
                <p>${e.location}</p>
                <button ${isReg ? "disabled" : ""} onclick="register(${e.event_id})">
                  ${isReg ? "Registered" : "Register"}
                </button>
              </div>
            `;
          });
        });
    });
}

// REGISTER
function register(id) {
  fetch("http://localhost:3000/register", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      username: currentUser,
      event_id: id
    })
  })
  .then(res => res.text())
  .then(() => loadEvents());
}

// 🔥 ADD EVENT (FIXED)
function addEvent() {
  fetch("http://localhost:3000/add-event", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      name: document.getElementById("name").value,
      date: document.getElementById("date").value,
      time: document.getElementById("time").value,
      location: document.getElementById("location").value,
      image: document.getElementById("image").value
    })
  })
  .then(res => res.text())
  .then(msg => {
    alert(msg);

    // 🔥 CRITICAL FIX
    loadEvents();

    // clear inputs
    name.value = "";
    date.value = "";
    time.value = "";
    location.value = "";
    image.value = "";
  });
}

// LOGOUT
function logout() {
  localStorage.removeItem("user");
  window.location = "login.html";
}

// INIT
if (window.location.pathname.includes("dashboard")) {
  loadEvents();
}