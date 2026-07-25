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
    orderBy,
    doc,
    setDoc 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";


// ==========================================
// 2. AUTHENTICATION SYSTEM & AUTO PROFILE SAVE
// ==========================================
const loginBtn = document.querySelector('.Profile\\/Login, button[aria-label="Profile / Login"]') || document.querySelector('.bg-\\[\\#0f2b48\\]');

// Listen to Auth State Changes & Auto Save User Profile to Firestore
onAuthStateChanged(auth, async (user) => {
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

            // 🚀 ইউজার লগইন করলেই তার প্রোফাইল 'users' কলেকশনে সেভ/আপডেট হবে
            try {
                await setDoc(doc(db, "users", user.uid), {
                    name: user.displayName || "Student User",
                    email: user.email || "",
                    photo: user.photoURL || "",
                    college: "MAKAUT Affiliate", // ডিফল্ট কলেজ (প্রয়োজনে পরিবর্তন করা যাবে)
                    dept: "IT",                  // ডিফল্ট ডিপার্টমেন্ট
                    year: "1st/2nd Year",
                    skills: ["JavaScript", "HTML/CSS", "Web Dev"],
                    lastLogin: new Date()
                }, { merge: true }); // merge: true দিলে ইউজার আগে থাকলে ডাটা ওভাররাইট না হয়ে আপডেট হবে

                console.log("User synced with Peer Finder successfully!");
            } catch (err) {
                console.error("Error updating user in Firestore:", err);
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
// 3. BENGAL PEER FINDER (REALTIME FETCH & NAVIGATION)
// ==========================================
let allPeers = [];
let currentSelectedPeer = "Peer";

// Peer Card "Send Direct Message" Button Handler
window.connectWithPeer = function(peerName) {
    currentSelectedPeer = peerName;
    
    // Update Right Side Chat Header
    const activePeerLabel = document.getElementById('activeChatPeerName');
    const chatInput = document.getElementById('chatInput');

    if (activePeerLabel) activePeerLabel.innerText = `Chat with ${peerName}`;
    if (chatInput) {
        chatInput.focus();
        chatInput.placeholder = `Message to ${peerName}...`;
    }
};

function loadPeerList() {
    const peerCardsList = document.getElementById("peerCardsList"); 
    const searchInput = document.getElementById("peerSearchInput");
    if (!peerCardsList) return;

    // Realtime Fetching from Firestore "users" Collection
    onSnapshot(collection(db, "users"), (snapshot) => {
        allPeers = [];
        snapshot.forEach((doc) => {
            allPeers.push({ id: doc.id, ...doc.data() });
        });
        
        renderPeerCards(allPeers);
    });

    // Search Filtering
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            const query = e.target.value.toLowerCase();
            const filteredPeers = allPeers.filter(peer => {
                const name = (peer.name || '').toLowerCase();
                const college = (peer.college || '').toLowerCase();
                const dept = (peer.dept || '').toLowerCase();
                const skills = peer.skills ? peer.skills.join(' ').toLowerCase() : '';

                return name.includes(query) || college.includes(query) || dept.includes(query) || skills.includes(query);
            });
            renderPeerCards(filteredPeers);
        });
    }
}

function renderPeerCards(peers) {
    const peerCardsList = document.getElementById("peerCardsList");
    if (!peerCardsList) return;

    peerCardsList.innerHTML = "";

    if (peers.length === 0) {
        peerCardsList.innerHTML = `<p style="text-align: center; color: #64748b; padding: 20px;">No registered peers found.</p>`;
        return;
    }

    peers.forEach((peer) => {
        const initials = peer.name 
            ? peer.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) 
            : "U";

        const skillsHTML = peer.skills && Array.isArray(peer.skills)
            ? peer.skills.map(s => `<span style="background: #f1f5f9; color: #334155; padding: 4px 10px; border-radius: 6px; font-size: 0.75rem; font-weight: 600;">${s}</span>`).join(" ")
            : `<span style="background: #f1f5f9; color: #334155; padding: 4px 10px; border-radius: 6px; font-size: 0.75rem; font-weight: 600;">Student</span>`;

        const card = document.createElement("div");
        card.style.cssText = "background: #ffffff; padding: 18px; border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 2px 8px rgba(0,0,0,0.03); display: flex; flex-direction: column; gap: 12px;";
        
        card.innerHTML = `
            <div style="display: flex; align-items: center; gap: 14px;">
                <div style="width: 44px; height: 44px; border-radius: 50%; background: #0f2b48; color: #ffffff; font-weight: bold; display: flex; align-items: center; justify-content: center; font-size: 0.95rem; flex-shrink: 0;">
                    ${initials}
                </div>
                <div>
                    <h4 style="font-weight: 700; color: #0f2b48; font-size: 1rem; margin: 0;">${peer.name || 'Anonymous Student'}</h4>
                    <p style="font-size: 0.8rem; color: #64748b; margin: 2px 0 0 0;">${peer.college || 'Engineering College'} • ${peer.dept || ''} ${peer.year || ''}</p>
                </div>
            </div>
            
            <div style="display: flex; flex-wrap: wrap; gap: 6px;">
                ${skillsHTML}
            </div>

            <button onclick="window.connectWithPeer('${peer.name || 'Peer'}')" style="width: 100%; background: #f97316; color: #ffffff; border: none; padding: 10px; border-radius: 10px; font-weight: 600; font-size: 0.85rem; cursor: pointer; transition: background 0.2s; display: flex; align-items: center; justify-content: center; gap: 8px;">
                <i class="fa-solid fa-paper-plane"></i> Send Direct Message
            </button>
        `;
        peerCardsList.appendChild(card);
    });
}


// ==========================================
// 3.5 DYNAMIC COLLEGE TO DEPARTMENT FILTERING
// ==========================================
const collegeDepartmentMap = {
    "Jadavpur University": ["CSE", "IT", "ECE", "EE", "ME", "CE", "CHE", "PE", "MME", "FT", "BT"],
    "University of Calcutta": ["CSE", "IT", "ECE", "EE", "CHE", "CT", "LT", "TT", "PST", "AEIE"],
    "MAKAUT": ["CSE", "IT", "CSE-AIML", "CSE-DS", "AI"],
    "KGEC": ["CSE", "IT", "ECE", "EE", "ME"],
    "JGEC": ["CSE", "ECE", "EE", "ME", "CE"],
    "CGEC": ["CSE", "ECE", "EE", "ME", "CE"],
    "GCECT": ["CSE", "IT", "CT"],
    "GCELT": ["CSE", "IT", "LT"],
    "GCETTS": ["CSE", "IT", "TT"],
    "GCETTB": ["CSE", "EE", "TT"],
    "AOT": ["CSE", "IT", "ECE", "EE", "ME", "AEIE"],
    "Heritage Institute of Technology": ["CSE", "IT", "ECE", "EE", "ME", "CE", "AEIE", "BT", "CHE", "CSBS", "CSE-AIML", "CSE-DS"],
    "Techno Main Salt Lake": ["CSE", "IT", "ECE", "EE", "ME", "CE", "AEIE", "FT", "CSBS", "CSE-AIML", "CSE-DS", "CSE-IOT"],
    "IEM": ["CSE", "IT", "ECE", "EE", "CSBS", "CSE-AIML"],
    "Netaji Subhash Engineering College": ["CSE", "IT", "ECE", "EE", "ME", "CE", "AEIE", "CSE-AIML"],
    "MSIT": ["CSE", "IT", "ECE", "EE", "ME", "CE"],
    "Narula Institute of Technology": ["CSE", "IT", "ECE", "EE", "ME", "CE", "CSE-AIML"],
    "GNIT": ["CSE", "IT", "ECE", "EE", "FT"],
    "HIT Haldia": ["CSE", "IT", "ECE", "EE", "ME", "CE", "CHE", "BT", "FT", "AEIE"]
};

function setupCollegeDeptFilter() {
    const collegeSelect = document.getElementById("selectCollege");
    const deptSelect = document.getElementById("selectDept");

    if (!collegeSelect || !deptSelect) return;

    collegeSelect.addEventListener("change", function () {
        const selectedCollege = this.value;
        const availableDepts = collegeDepartmentMap[selectedCollege];

        Array.from(deptSelect.options).forEach(option => {
            if (!option.value) return;

            const originalText = option.text.replace(" (Not Available)", "");

            if (!selectedCollege || (availableDepts && availableDepts.includes(option.value))) {
                option.disabled = false;
                option.text = originalText;
            } else {
                option.disabled = true;
                option.text = `${originalText} (Not Available)`;
            }
        });

        if (deptSelect.selectedOptions[0] && deptSelect.selectedOptions[0].disabled) {
            deptSelect.value = "";
        }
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
// 5. REAL-TIME DIRECT MESSAGING BACKEND
// ==========================================
window.sendDirectMessage = async function() {
    const chatInputBtn = document.getElementById('chatInput');
    const chatMessagesContainer = document.getElementById('dmMessages') || document.querySelector('.chat-body');

    if (!chatInputBtn) return;
    const text = chatInputBtn.value.trim();
    if (!text) return;

    // ১. UI-তে তাৎক্ষণিক মেসেজ যোগ করা
    if (chatMessagesContainer) {
        const msgDiv = document.createElement('div');
        msgDiv.className = "msg sent"; 
        msgDiv.innerHTML = `<p>${text}</p>`;
        chatMessagesContainer.appendChild(msgDiv);
        
        // অটো-স্ক্রোল নিচে নেওয়া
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
        console.error("Firestore Error:", err);
    }
};

// Event Listeners for Page Load
document.addEventListener('DOMContentLoaded', () => {
    loadPeerList();
    setupCollegeDeptFilter();

    const sendMsgBtn = document.getElementById('chatSendBtn');
    const chatInputBtn = document.getElementById('chatInput');

    if (sendMsgBtn) {
        sendMsgBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.sendDirectMessage();
        });
    }

    if (chatInputBtn) {
        chatInputBtn.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                window.sendDirectMessage();
            }
        });
    }
});

// ==========================================
// ACADEMIC VAULT RESOURCE UPLOAD LOGIC
// ==========================================
const openModalBtn = document.getElementById('openUploadModalBtn');
const closeModalBtn = document.getElementById('closeUploadModalBtn');
const uploadModal = document.getElementById('uploadModal');
const uploadForm = document.getElementById('resourceUploadForm');

if (openModalBtn && uploadModal) {
    openModalBtn.addEventListener('click', () => {
        uploadModal.style.display = 'flex';
    });
}

if (closeModalBtn && uploadModal) {
    closeModalBtn.addEventListener('click', () => {
        uploadModal.style.display = 'none';
    });
}

if (uploadForm) {
    uploadForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const title = document.getElementById('resTitle').value;
        const category = document.getElementById('resCategory').value;
        const semester = document.getElementById('resSemester').value;
        const link = document.getElementById('resLink').value;

        try {
            await addDoc(collection(db, "resources"), {
                title: title,
                category: category,
                semester: semester,
                link: link,
                uploadedBy: auth.currentUser ? (auth.currentUser.displayName || "Anonymous Student") : "Guest User",
                createdAt: new Date()
            });

            alert("🎉 Resource uploaded successfully!");
            uploadForm.reset();
            uploadModal.style.display = 'none';
        } catch (err) {
            console.error("Error uploading resource:", err);
            alert("Upload failed. Please try again.");
        }
    });
}


// ==========================================
// ASSIGNMENT & RESOURCE MODAL SYSTEM
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const assignmentsCard = document.getElementById('assignmentsCard');
    const assignmentsModal = document.getElementById('assignmentsViewModal');
    const closeAssignmentsModalBtn = document.getElementById('closeAssignmentsModalBtn');
    
    const uploadFromAssignmentsBtn = document.getElementById('uploadFromAssignmentsBtn');
    const assignUploadModal = document.getElementById('assignmentUploadModal');
    const closeAssignmentUploadBtn = document.getElementById('closeAssignmentUploadBtn');
    
    const openModalBtn = document.getElementById('openUploadModalBtn');
    const uploadModal = document.getElementById('uploadModal');
    const closeModalBtn = document.getElementById('closeUploadModalBtn');

    // 1. Open Assignments View Modal
    if (assignmentsCard && assignmentsModal) {
        assignmentsCard.style.cursor = 'pointer';
        assignmentsCard.addEventListener('click', () => {
            assignmentsModal.style.display = 'flex';
        });
    }

    // Close Assignments View Modal
    if (closeAssignmentsModalBtn && assignmentsModal) {
        closeAssignmentsModalBtn.addEventListener('click', () => {
            assignmentsModal.style.display = 'none';
        });
    }

    // 2. Open Dedicated Assignment Upload Form from Popup
    if (uploadFromAssignmentsBtn && assignUploadModal) {
        uploadFromAssignmentsBtn.addEventListener('click', () => {
            if (assignmentsModal) assignmentsModal.style.display = 'none';
            assignUploadModal.style.display = 'flex';
        });
    }

    // Close Assignment Upload Form
    if (closeAssignmentUploadBtn && assignUploadModal) {
        closeAssignmentUploadBtn.addEventListener('click', () => {
            assignUploadModal.style.display = 'none';
        });
    }

    // 3. General Resource Upload Modal (Books/Notes)
    if (openModalBtn && uploadModal) {
        openModalBtn.addEventListener('click', () => {
            uploadModal.style.display = 'flex';
        });
    }

    if (closeModalBtn && uploadModal) {
        closeModalBtn.addEventListener('click', () => {
            uploadModal.style.display = 'none';
        });
    }
});

// Dedicated Assignment Upload Modal Open/Close Logic
const assignModal = document.getElementById('assignmentUploadModal');
const openAssignBtn = document.getElementById('openAssignmentModalBtn');
const closeAssignBtn = document.getElementById('closeAssignmentUploadBtn');

// বাটন ক্লিক করলে Modal খুলবে
if (openAssignBtn && assignModal) {
    openAssignBtn.addEventListener('click', () => {
        assignModal.style.display = 'flex';
    });
}

// ✕ ক্রসে ক্লিক করলে Modal বন্ধ হবে
if (closeAssignBtn && assignModal) {
    closeAssignBtn.addEventListener('click', () => {
        assignModal.style.display = 'none';
    });
}

// স্ক্রিনের বাইরে ফাঁকা জায়গায় ক্লিক করলেও বন্ধ হবে
window.addEventListener('click', (e) => {
    if (e.target === assignModal) {
        assignModal.style.display = 'none';
    }
});


// Lab Manual Modal Logic
const labModal = document.getElementById('labUploadModal');
const openLabBtn = document.getElementById('openLabModalBtn');
const closeLabBtn = document.getElementById('closeLabUploadBtn');

if (openLabBtn && labModal) {
    openLabBtn.addEventListener('click', () => {
        labModal.style.display = 'flex';
    });
}

if (closeLabBtn && labModal) {
    closeLabBtn.addEventListener('click', () => {
        labModal.style.display = 'none';
    });
}

window.addEventListener('click', (e) => {
    if (e.target === labModal) {
        labModal.style.display = 'none';
    }
});


// PYQ Modal Controls
const openPyqModalBtn = document.getElementById('openPyqModalBtn');
const closePyqUploadBtn = document.getElementById('closePyqUploadBtn');
const pyqUploadModal = document.getElementById('pyqUploadModal');

if(openPyqModalBtn && pyqUploadModal) {
    openPyqModalBtn.addEventListener('click', () => {
        pyqUploadModal.style.display = 'flex';
    });
}

if(closePyqUploadBtn && pyqUploadModal) {
    closePyqUploadBtn.addEventListener('click', () => {
        pyqUploadModal.style.display = 'none';
    });
}

// Handwritten Notes Modal Controls
const openNotesModalBtn = document.getElementById('openNotesModalBtn');
const closeNotesUploadBtn = document.getElementById('closeNotesUploadBtn');
const notesUploadModal = document.getElementById('notesUploadModal');

if(openNotesModalBtn && notesUploadModal) {
    openNotesModalBtn.addEventListener('click', () => {
        notesUploadModal.style.display = 'flex';
    });
}

if(closeNotesUploadBtn && notesUploadModal) {
    closeNotesUploadBtn.addEventListener('click', () => {
        notesUploadModal.style.display = 'none';
    });
}


// ==========================================
// DIRECT MESSAGING LOGIC (FIREBASE CHAT)
// ==========================================

let activeChatUserId = null;

// ১. স্টুডেন্ট কার্ডের 'Send Direct Message' বাটনে ক্লিক করলে
document.addEventListener('click', function (e) {
    if (e.target && e.target.classList.contains('send-msg-btn')) {
        const userId = e.target.getAttribute('data-user-id');
        const userName = e.target.getAttribute('data-user-name');
        
        activeChatUserId = userId;
        
        // চ্যাট বক্সের টাইটেল আপডেট
        const chatHeader = document.querySelector('.chat-header-title');
        if (chatHeader) chatHeader.innerText = `Chat with ${userName}`;
        
        // লাইভ মেসেজ লোড করা শুরু
        listenToMessages(userId);
    }
});

// ২. Send বাটনে ক্লিক করে মেসেজ পাঠানো
const sendBtn = document.getElementById('sendMessageBtn');
const msgInput = document.getElementById('messageInput');

if (sendBtn && msgInput) {
    sendBtn.addEventListener('click', async () => {
        const text = msgInput.value.trim();
        const currentUser = firebase.auth().currentUser;

        if (!currentUser) {
            alert("মেসেজ পাঠাতে আগে Profile / Login এ ক্লিক করে লগইন করুন!");
            return;
        }

        if (!activeChatUserId) {
            alert("মেসেজ পাঠানোর জন্য আগে কোনো ইউজারের 'Send Direct Message' বাটনে ক্লিক করুন!");
            return;
        }

        if (text !== "") {
            try {
                await db.collection("chats").add({
                    senderId: currentUser.uid,
                    receiverId: activeChatUserId,
                    message: text,
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });
                
                msgInput.value = "";
            } catch (err) {
                console.error("Error sending message: ", err);
                alert("মেসেজ পাঠাতে সমস্যা হচ্ছে: " + err.message);
            }
        }
    });
}


function listenToMessages(targetUserId) {
    const currentUser = firebase.auth().currentUser;
    if (!currentUser) return;

    db.collection("chats")
        .orderBy("timestamp", "asc")
        .onSnapshot((snapshot) => {
            const chatContainer = document.getElementById('chatMessagesContainer');
            if (!chatContainer) return;
            
            chatContainer.innerHTML = ''; 

            snapshot.forEach((doc) => {
                const data = doc.data();

                const isCurrentConversation = 
                    (data.senderId === currentUser.uid && data.receiverId === targetUserId) ||
                    (data.senderId === targetUserId && data.receiverId === currentUser.uid);

                if (isCurrentConversation) {
                    const isMe = data.senderId === currentUser.uid;
                    
                    const msgDiv = document.createElement('div');
                    msgDiv.style.padding = "8px 12px";
                    msgDiv.style.margin = "6px 0";
                    msgDiv.style.borderRadius = "10px";
                    msgDiv.style.maxWidth = "75%";
                    msgDiv.style.wordBreak = "break-word";
                    
                    if (isMe) {
                        msgDiv.style.background = "#0f2b48";
                        msgDiv.style.color = "#ffffff";
                        msgDiv.style.marginLeft = "auto"; // ডানদিকে থাকবে
                    } else {
                        msgDiv.style.background = "#e2e8f0";
                        msgDiv.style.color = "#1e293b";
                        msgDiv.style.marginRight = "auto"; // বামদিকে থাকবে
                    }

                    msgDiv.innerText = data.message;
                    chatContainer.appendChild(msgDiv);
                }
            });

            chatContainer.scrollTop = chatContainer.scrollHeight;
        });
}


// Upload Assignment Modal Controls
const openAssignmentModalBtn = document.getElementById('openAssignmentModalBtn');
const closeAssignmentModalBtn = document.getElementById('closeAssignmentModalBtn');
const assignmentModal = document.getElementById('assignmentModal');

if (openAssignmentModalBtn && assignmentModal) {
    openAssignmentModalBtn.addEventListener('click', () => {
        assignmentModal.style.display = 'flex';
    });
}

if (closeAssignmentModalBtn && assignmentModal) {
    closeAssignmentModalBtn.addEventListener('click', () => {
        assignmentModal.style.display = 'none';
    });
}


// =========================================================
// FETCH & SHOW ACADEMIC RESOURCES (MODULAR SDK)
// =========================================================
import { getDocs, where } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Global variable to hold fetched category data
let currentFetchedResources = {
    notes: [],
    pyq: [],
    lab: [],
    assignment: [],
    book: []
};

document.addEventListener('DOMContentLoaded', () => {
    const deptSelect = document.querySelectorAll('.section-block select')[1];
    const semSelect = document.querySelectorAll('.section-block select')[2];

    if (deptSelect) deptSelect.addEventListener('change', fetchResourcesFromFirebase);
    if (semSelect) semSelect.addEventListener('change', fetchResourcesFromFirebase);

    // Modal Close
    const closeBtn = document.getElementById('closeResourceViewerBtn');
    const modal = document.getElementById('resourceViewerModal');
    if (closeBtn && modal) {
        closeBtn.addEventListener('click', () => { modal.style.display = 'none'; });
    }
});

// 1. Firebase Query on Select Change
async function fetchResourcesFromFirebase() {
    const deptSelects = document.querySelectorAll('.section-block select');
    if (deptSelects.length < 3) return;

    const selectedDept = deptSelects[1].value;
    const selectedSem = deptSelects[2].value;

    if (!selectedDept || !selectedSem) return;

    try {
        const q = query(
            collection(db, "resources"),
            where("dept", "==", selectedDept),
            where("semester", "==", selectedSem)
        );

        const snapshot = await getDocs(q);

        // Reset Cache
        currentFetchedResources = { notes: [], pyq: [], lab: [], assignment: [], book: [] };

        snapshot.forEach(doc => {
            const data = doc.data();
            if (currentFetchedResources[data.category]) {
                currentFetchedResources[data.category].push(data);
            }
        });

        console.log("Database Sync Complete:", currentFetchedResources);
    } catch (err) {
        console.error("Error loading resources:", err);
    }
}

// 2. Open Specific Category Modal on Card Click
window.showCategoryResources = function(categoryKey, categoryName) {
    const deptSelects = document.querySelectorAll('.section-block select');
    const selectedDept = deptSelects[1] ? deptSelects[1].value : "";
    const selectedSem = deptSelects[2] ? deptSelects[2].value : "";

    if (!selectedDept || !selectedSem) {
        alert("⚠️ Please select Department and Semester first!");
        return;
    }

    const modal = document.getElementById('resourceViewerModal');
    const modalTitle = document.getElementById('resourceModalTitle');
    const itemsContainer = document.getElementById('resourceItemsList');

    if (modalTitle) modalTitle.innerText = `${categoryName} (${selectedDept} - ${selectedSem})`;
    if (itemsContainer) itemsContainer.innerHTML = '';

    const items = currentFetchedResources[categoryKey] || [];

    if (items.length === 0) {
        if (itemsContainer) {
            itemsContainer.innerHTML = `
                <div style="text-align: center; color: #94a3b8; padding: 20px; font-size: 0.9rem;">
                    📂 No ${categoryName} uploaded yet for ${selectedDept} ${selectedSem}.
                </div>`;
        }
    } else {
        items.forEach(item => {
            const card = document.createElement('div');
            card.style.cssText = "background: #f8fafc; border: 1px solid #e2e8f0; padding: 12px; border-radius: 10px; display: flex; justify-content: space-between; align-items: center;";
            card.innerHTML = `
                <div>
                    <h5 style="margin: 0; color: #0f2b48; font-size: 0.9rem; font-weight: 600;">${item.title}</h5>
                    <small style="color: #64748b; font-size: 0.75rem;">Category: ${item.category.toUpperCase()}</small>
                </div>
                <a href="${item.fileUrl || item.link}" target="_blank" style="background: #2563eb; color: #fff; text-decoration: none; padding: 6px 12px; border-radius: 6px; font-size: 0.8rem; font-weight: 600;">
                    📥 View / Download
                </a>
            `;
            if (itemsContainer) itemsContainer.appendChild(card);
        });
    }

    if (modal) modal.style.display = 'flex';
};