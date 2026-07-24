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


import { collection, addDoc, onSnapshot, query, orderBy } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Modal Elements
const reportModal = document.getElementById('reportModal');
const closeReportModal = document.getElementById('closeReportModal');
const lostFoundForm = document.getElementById('lostFoundForm');

// Open/Close Modal
document.addEventListener('click', (e) => {
    if (e.target.innerText && e.target.innerText.includes('Report Lost Item')) {
        reportModal.classList.remove('hidden');
        reportModal.classList.add('flex');
    }
});

if (closeReportModal) {
    closeReportModal.addEventListener('click', () => {
        reportModal.classList.add('hidden');
        reportModal.classList.remove('flex');
    });
}

// 1. Save Data to Firestore
if (lostFoundForm) {
    lostFoundForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const status = document.getElementById('itemStatus').value;
        const title = document.getElementById('itemTitle').value;
        const location = document.getElementById('itemLocation').value;
        const desc = document.getElementById('itemDesc').value;

        try {
            await addDoc(collection(db, "lostAndFound"), {
                status: status,
                title: title,
                location: location,
                desc: desc,
                createdAt: new Date()
            });
            
            lostFoundForm.reset();
            reportModal.classList.add('hidden');
            alert("Report submitted successfully!");
        } catch (error) {
            console.error("Error adding document: ", error);
        }
    });
}

// 2. Real-time Fetch Data from Firestore
const lostFoundContainer = document.querySelector('.grid.grid-cols-1.md\\:grid-cols-2') || document.querySelector('#campus-lost-found .grid');

if (lostFoundContainer) {
    const q = query(collection(db, "lostAndFound"), orderBy("createdAt", "desc"));
    
    onSnapshot(q, (snapshot) => {
        lostFoundContainer.innerHTML = ''; // Clear previous items
        snapshot.forEach((doc) => {
            const item = doc.data();
            const badgeColor = item.status === 'LOST' ? 'bg-red-500' : 'bg-emerald-500';
            
            const cardHTML = `
                <div class="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-3">
                    <span class="${badgeColor} text-white text-xs font-bold px-2.5 py-1 rounded-full uppercase">${item.status}</span>
                    <h3 class="font-bold text-gray-800 text-lg">${item.title}</h3>
                    <p class="text-sm text-gray-500">📍 ${item.location}</p>
                    <p class="text-sm text-gray-600 bg-gray-50 p-3 rounded-xl">${item.desc}</p>
                </div>
            `;
            lostFoundContainer.innerHTML += cardHTML;
        });
    });
}