// ==========================================
// 1. IMPORTS FROM CONFIG & FIREBASE SDK
// ==========================================
import { auth, provider, db } from "./firebase-config.js";

import { 
    signInWithPopup, 
    signInAnonymously, 
    signOut, 
    onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

import { 
    collection, 
    addDoc, 
    onSnapshot, 
    query, 
    orderBy 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";


// ==========================================
// 2. AUTHENTICATION SYSTEM
// ==========================================
const loginBtn = document.querySelector('.Profile\\/Login, button[aria-label="Profile / Login"]') || document.querySelector('.bg-\\[\\#0f2b48\\]');

// Listen to Auth State Changes
onAuthStateChanged(auth, (user) => {
    if (user) {
        if (user.isAnonymous) {
            console.log("Logged in as Guest User");
            if (loginBtn) loginBtn.innerHTML = `<span>👤 Guest Student</span>`;
        } else {
            console.log("Logged in as:", user.displayName);
            if (loginBtn) {
                const firstName = user.displayName ? user.displayName.split(" ")[0] : "User";
                loginBtn.innerHTML = `<span>👤 ${firstName}</span>`;
            }
        }
    } else {
        if (loginBtn) loginBtn.innerHTML = `Profile / Login`;
    }
});

// Auth Helper Functions
window.handleGoogleLogin = function() {
    signInWithPopup(auth, provider)
        .then((result) => console.log("Google Sign-In Success:", result.user))
        .catch((error) => console.error("Google Sign-In Error:", error));
};

window.handleGuestLogin = function() {
    signInAnonymously(auth)
        .then(() => console.log("Guest Sign-In Success"))
        .catch((error) => console.error("Guest Sign-In Error:", error));
};

window.handleLogout = function() {
    signOut(auth).then(() => console.log("Logged out successfully"));
};


// ==========================================
// 3. BENGAL PEER FINDER (REALTIME FETCH)
// ==========================================
function loadPeerList() {
    const peerGrid = document.querySelector(".peer-cards-container") || document.querySelector(".cards-grid"); 
    if (!peerGrid) return;

    onSnapshot(collection(db, "users"), (snapshot) => {
        peerGrid.innerHTML = ""; // Clear existing static cards

        snapshot.forEach((doc) => {
            const peer = doc.data();
            
            const card = document.createElement("div");
            card.className = "peer-card bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-3";
            card.innerHTML = `
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-blue-100 text-blue-600 font-bold flex items-center justify-center">
                        ${peer.name ? peer.name.charAt(0) : 'U'}
                    </div>
                    <div>
                        <h4 class="font-bold text-gray-800">${peer.name || 'Anonymous User'}</h4>
                        <p class="text-xs text-gray-500">${peer.college || ''} • ${peer.dept || ''} ${peer.year || ''}</p>
                    </div>
                </div>
                <div class="flex flex-wrap gap-1 text-xs">
                    ${peer.skills ? peer.skills.map(s => `<span class="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md">${s}</span>`).join('') : ''}
                </div>
                <button class="w-100 mt-2 bg-orange-500 text-white text-xs py-1.5 rounded-lg font-medium hover:bg-orange-600" onclick="alert('Connecting with ${peer.name}...')">Chat</button>
            `;
            peerGrid.appendChild(card);
        });
    });
}


// ==========================================
// 4. CAMPUS LOST & FOUND SYSTEM
// ==========================================
const reportModal = document.getElementById('reportModal');
const closeReportModal = document.getElementById('closeReportModal');
const lostFoundForm = document.getElementById('lostFoundForm');

// Modal Toggle
document.addEventListener('click', (e) => {
    if (e.target.innerText && e.target.innerText.includes('Report Lost Item')) {
        if (reportModal) {
            reportModal.classList.remove('hidden');
            reportModal.classList.add('flex');
        }
    }
});

if (closeReportModal) {
    closeReportModal.addEventListener('click', () => {
        reportModal.classList.add('hidden');
        reportModal.classList.remove('flex');
    });
}

// Submit Lost & Found Data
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
            if (reportModal) reportModal.classList.add('hidden');
            alert("Report submitted successfully!");
        } catch (error) {
            console.error("Error adding document: ", error);
        }
    });
}

// Fetch Realtime Lost & Found Data
const lostFoundContainer = document.querySelector('.grid.grid-cols-1.md\\:grid-cols-2') || document.querySelector('#campus-lost-found .grid');

if (lostFoundContainer) {
    const q = query(collection(db, "lostAndFound"), orderBy("createdAt", "desc"));
    
    onSnapshot(q, (snapshot) => {
        lostFoundContainer.innerHTML = '';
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


// ==========================================
// 5. INITIALIZE ON DOM LOAD
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    loadPeerList();
});

// ==========================================
// REAL-TIME DIRECT MESSAGING (MODULE COMPATIBLE)
// ==========================================
window.sendDirectMessage = async function() {
    const chatInputBtn = document.getElementById('chatInput');
    const chatMessagesContainer = document.getElementById('dmMessages') || document.querySelector('.chat-body');

    if (!chatInputBtn) return;
    const text = chatInputBtn.value.trim();
    if (!text) return;

    // ১. স্ক্রিনে মেসেজটি দেখানোর জন্য (UI Update)
    if (chatMessagesContainer) {
        const msgDiv = document.createElement('div');
        msgDiv.className = "msg sent"; // আপনার CSS স্টাইল অনুযায়ী
        msgDiv.innerHTML = `<p>${text}</p>`;
        chatMessagesContainer.appendChild(msgDiv);
        
        // অটো স্ক্রোল নিচে নামানো
        chatMessagesContainer.scrollTop = chatMessagesContainer.scrollHeight;
    }

    chatInputBtn.value = ""; // Input Box খালি করা

    // ২. Firestore Database-এ মেসেজ সেভ করা
    try {
        await addDoc(collection(db, "chats"), {
            message: text,
            sender: auth.currentUser ? (auth.currentUser.displayName || "Guest Student") : "You",
            createdAt: new Date()
        });
    } catch (err) {
        console.error("Firestore Error:", err);
    }
};

// Enter বাটন প্রেসের জন্য Event Listener
document.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && e.target && e.target.id === 'chatInput') {
        e.preventDefault();
        window.sendDirectMessage();
    }
});

// ==========================================
// REAL-TIME DIRECT MESSAGING BACKEND
// ==========================================
const chatInputBtn = document.getElementById('chatInput');
const sendMsgBtn = document.getElementById('chatSendBtn');
const chatMessagesContainer = document.getElementById('dmMessages');

async function sendDirectMessage() {
    if (!chatInputBtn) return;
    const text = chatInputBtn.value.trim();
    if (!text) return;

    // ১. UI-তে তাৎক্ষণিক মেসেজ যোগ করা
    if (chatMessagesContainer) {
        const msgDiv = document.createElement('div');
        msgDiv.className = "msg sent";
        msgDiv.innerHTML = `<p>${text}</p>`;
        chatMessagesContainer.appendChild(msgDiv);
        
        // অটো-স্ক্রোল একদম নিচে নেওয়ার জন্য
        chatMessagesContainer.scrollTop = chatMessagesContainer.scrollHeight;
    }

    chatInputBtn.value = ""; // ইনপুট বক্স খালি করা

    // ২. Firestore Database-এ সেভ করা
    try {
        await addDoc(collection(db, "chats"), {
            message: text,
            sender: auth.currentUser ? (auth.currentUser.displayName || "Guest Student") : "You",
            createdAt: new Date()
        });
        console.log("Message saved to Firestore successfully!");
    } catch (err) {
        console.error("Error saving message to Firestore:", err);
    }
}

// Event Listeners (Button & Enter Key)
if (sendMsgBtn) {
    sendMsgBtn.addEventListener('click', sendDirectMessage);
}

if (chatInputBtn) {
    chatInputBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            sendDirectMessage();
        }
    });
}