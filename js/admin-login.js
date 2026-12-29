"use strict";

const loginForm = document.getElementById("adminLoginForm");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const loginMessage = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");

togglePassword.addEventListener("click", function () {
    const isPassword = passwordInput.type === "password";

    passwordInput.type = isPassword ? "text" : "password";
    togglePassword.textContent = isPassword ? "Hide" : "Show";
    togglePassword.setAttribute(
        "aria-label",
        isPassword ? "Hide password" : "Show password"
    );
});

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    loginMessage.hidden = true;
    loginButton.disabled = true;

    try {
        const response = await fetch("../../Php/admin-login.php", {
            method: "POST",
            headers: { "Accept": "application/json" },
            body: new FormData(loginForm)
        });
        let result;
        try {
            result = await response.json();
        } catch {
            throw new Error("The sign-in service returned an invalid response.");
        }

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Sign-in failed.");
        }

        window.location.replace("dashboard.php");
    } catch (error) {
        showMessage(error.message || "Sign-in failed. Please try again.");
    } finally {
        loginButton.disabled = false;
    }
});

function showMessage(message) {
    loginMessage.textContent = message;
    loginMessage.hidden = false;
}
