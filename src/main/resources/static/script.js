let role = "ADMIN";

// 🔄 SWITCH ROLE
function setRole(selectedRole, btn) {
    role = selectedRole;

    let buttons = document.querySelectorAll(".toggle button");
    buttons.forEach(b => b.classList.remove("active"));

    btn.classList.add("active");
}

// 🔐 LOGIN FUNCTION
function login() {

    let username = document.getElementById("username").value.trim();
    let password = document.getElementById("password").value.trim();
    let btn = document.querySelector(".login-btn");

    // 🚫 prevent multiple clicks
    btn.disabled = true;

    // ✅ Validation
    if (username === "" || password === "") {
        document.getElementById("result").innerText = "⚠️ Please enter username & password";
        btn.disabled = false;
        return;
    }

    fetch(`/api/login?username=${username}&password=${password}&role=${role}`, {
        method: "POST"
    })
    .then(res => res.text())
    .then(data => {

        console.log("Login Response:", data);

        // ❗ IMPORTANT: save only if success
        if (data.includes("ADMIN") || data.includes("TECHNICIAN")) {

            // 💾 Save login info
            localStorage.setItem("userRole", role);
            localStorage.setItem("username", username);

            // 🚀 Redirect
            // 🚀 Redirect based on selected ROLE
            if (role === "ADMIN") {
                window.location.href = "/dashboard.html";
            } 
            else {
                window.location.href = "/technician.html";
            }

        } else {
            document.getElementById("result").innerText = "❌ Invalid Credentials";
            btn.disabled = false;
        }
    })
    .catch(err => {
        console.log(err);
        document.getElementById("result").innerText = "⚠️ Server Error";
        btn.disabled = false;
    });
}

// 👁️ PASSWORD TOGGLE
function togglePassword() {
    let pass = document.getElementById("password");
    pass.type = (pass.type === "password") ? "text" : "password";
}

// 🔁 SWITCH TO TECHNICIAN
function switchRole() {
    let buttons = document.querySelectorAll(".toggle button");
    buttons[1].click();
}