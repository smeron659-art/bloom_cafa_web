
const loginForm = document.getElementById("adminLoginForm");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const loginMessage = document.getElementById("loginMessage");

togglePassword.addEventListener("click", () => {
    const isPassword = passwordInput.type === "password";

    passwordInput.type = isPassword ? "text" : "password";
    togglePassword.textContent = isPassword ? "Hide" : "Show";
    togglePassword.setAttribute(
        "aria-label",
        isPassword ? "Hide password" : "Show password"
    );
});

loginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = passwordInput.value;

    loginMessage.hidden = true;

    if (!email || !password) {
        showMessage("Please enter your email address and password.");
        return;
    }

     

    showMessage(
        "The login service is not connected yet. Connect the secure authentication service before signing in."
    );
});

function showMessage(message) {
    loginMessage.textContent = message;
    loginMessage.hidden = false;
}
