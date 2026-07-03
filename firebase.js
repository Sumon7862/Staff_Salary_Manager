// Import Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";


// Your Firebase Config

const firebaseConfig = {
    apiKey: "AIzaSyAR86_B4N2rmx0rIRaWUynbE6x_DH8BbMI",
    authDomain: "staff-salary-manager.firebaseapp.com",
    projectId: "staff-salary-manager",
    storageBucket: "staff-salary-manager.firebasestorage.app",
    messagingSenderId: "954258093950",
    appId: "1:954258093950:web:442bae12bb57d4592aa52f"
};

// Initialize

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
