import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyD-PS3LeirfgLratEWb-7oGDZiJJeXqfS4",
    authDomain: "edunexus-8a224.firebaseapp.com",
    projectId: "edunexus-8a224",
    storageBucket: "edunexus-8a224.firebasestorage.app",
    messagingSenderId: "362136719863",
    appId: "1:362136719863:web:6b917a8b2ea0bd42329ef2",
    measurementId: "G-HV90FW7K7P"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = getFirestore(app);