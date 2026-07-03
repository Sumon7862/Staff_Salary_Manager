import { auth } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

const email = document.getElementById("email");
const password = document.getElementById("password");
const loginBtn = document.getElementById("loginBtn");
const error = document.getElementById("error");

// Already Logged In
onAuthStateChanged(auth, (user) => {
    if (user) {
        window.location.href = "index.html";
    }
});

// Login
loginBtn.addEventListener("click", async () => {

    error.textContent = "";

    try {

        loginBtn.disabled = true;
        loginBtn.textContent = "Logging in...";

        await signInWithEmailAndPassword(
            auth,
            email.value.trim(),
            password.value
        );

        window.location.href = "index.html";

    } catch (err) {

        error.textContent = "Invalid Email or Password";

        loginBtn.disabled = false;
        loginBtn.textContent = "Login";

    }

});