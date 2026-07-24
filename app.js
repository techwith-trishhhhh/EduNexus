import { auth, provider, db } from "./firebase-config.js";
import { 
    signInWithPopup, 
    signInAnonymously, 
    signOut, 
    onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

// DOM Elements
const loginBtn = document.querySelector('.Profile\\/Login, button[aria-label="Profile / Login"]') || document.querySelector('.bg-\\[\\#0f2b48\\]');

// Listen to Auth State Changes
onAuthStateChanged(auth, (user) => {
    if (user) {
        if (user.isAnonymous) {
            console.log("Logged in as Guest User");
            if (loginBtn) {
                loginBtn.innerHTML = `<span>👤 Guest Student</span>`;
            }
        } else {
            console.log("Logged in as:", user.displayName);
            if (loginBtn) {
                const firstName = user.displayName ? user.displayName.split(" ")[0] : "User";
                loginBtn.innerHTML = `<span>👤 ${firstName}</span>`;
            }
        }
    } else {
        if (loginBtn) {
            loginBtn.innerHTML = `Profile / Login`;
        }
    }
});

// Google Login Function
window.handleGoogleLogin = function() {
    signInWithPopup(auth, provider)
        .then((result) => {
            console.log("Google Sign-In Success:", result.user);
        })
        .catch((error) => {
            console.error("Google Sign-In Error:", error);
        });
};

// Guest Login Function
window.handleGuestLogin = function() {
    signInAnonymously(auth)
        .then(() => {
            console.log("Guest Sign-In Success");
        })
        .catch((error) => {
            console.error("Guest Sign-In Error:", error);
        });
};

// Logout Function
window.handleLogout = function() {
    signOut(auth).then(() => {
        console.log("Logged out successfully");
    });
};