import { auth, provider } from "./firebase-config.js";
import { signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. THEME SWITCHER
    // ==========================================
    const themeBtn = document.getElementById('themeToggleBtn') || document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('themeIcon') || document.querySelector('.fa-sun, .fa-moon');
    const htmlTag = document.documentElement;

    const savedTheme = localStorage.getItem('edunexus-theme') || localStorage.getItem('theme') || 'light';
    htmlTag.classList.remove('light', 'dark');
    htmlTag.classList.add(savedTheme);

    if (themeIcon) {
        themeIcon.className = savedTheme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    }

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const isDark = htmlTag.classList.contains('dark');
            const newTheme = isDark ? 'light' : 'dark';

            htmlTag.classList.remove('light', 'dark');
            htmlTag.classList.add(newTheme);

            if (themeIcon) {
                themeIcon.className = newTheme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
            }

            localStorage.setItem('edunexus-theme', newTheme);
            localStorage.setItem('theme', newTheme);
        });
    }

    // ==========================================
    // 2. LANGUAGE TRANSLATION
    // ==========================================
    const translations = {
        en: {
            heroBadge: '<i class="fa-solid fa-bolt"></i> West Bengal\'s Premier Student Network',
            heroTitle: 'Empowering West Bengal\'s <br><span class="gradient-text">Engineering Ecosystem</span>',
            heroDesc: 'Explore Colleges, Subject-Wise PYQs, Cross-College Skill Hubs, Direct Peer Messaging & Placement Intelligence in one single platform.',
            btnFindPeers: '<i class="fa-solid fa-user-plus"></i> Find Bengal Peers',
            btnAcademicVault: '<i class="fa-solid fa-folder-tree"></i> Academic Vault',
            navColleges: '<i class="fa-solid fa-university"></i> Colleges',
            navAcademics: '<i class="fa-solid fa-book-bookmark"></i> Academics',
            navPeers: '<i class="fa-solid fa-users-viewfinder"></i> Peer Finder',
            navCommunities: '<i class="fa-solid fa-comments"></i> Communities',
            navEvents: '<i class="fa-solid fa-trophy"></i> Events & Hacks',
            navPlacements: '<i class="fa-solid fa-briefcase"></i> Placements',
            navLostFound: '<i class="fa-solid fa-box-open"></i> Lost & Found'
        },
        bn: {
            heroBadge: '<i class="fa-solid fa-bolt"></i> পশ্চিমবঙ্গের সেরা ইঞ্জিনিয়ারিং স্টুডেন্ট নেটওয়ার্ক',
            heroTitle: 'পশ্চিমবঙ্গের ইঞ্জিনিয়ারদের জন্য <br><span class="gradient-text">ডিজিটাল ইকোসিস্টেম</span>',
            heroDesc: 'কলেজ গাইড, সেমিস্টার নোটস ও PYQ, ক্রস-কলেজ স্কিল হাব, সরাসরি পিয়ার মেসেজিং এবং প্লেসমেন্ট আপডেট—সব এক প্ল্যাটফর্মে।',
            btnFindPeers: '<i class="fa-solid fa-user-plus"></i> সহপাঠী খুঁজুন',
            btnAcademicVault: '<i class="fa-solid fa-folder-tree"></i> একাডেমিক ভল্ট',
            navColleges: '<i class="fa-solid fa-university"></i> কলেজসমূহ',
            navAcademics: '<i class="fa-solid fa-book-bookmark"></i> পড়াশোনা',
            navPeers: '<i class="fa-solid fa-users-viewfinder"></i> পিয়ার ফাইন্ডার',
            navCommunities: '<i class="fa-solid fa-comments"></i> কমিউনিটি',
            navEvents: '<i class="fa-solid fa-trophy"></i> ইভেন্ট ও হ্যাকাথন',
            navPlacements: '<i class="fa-solid fa-briefcase"></i> প্লেসমেন্ট',
            navLostFound: '<i class="fa-solid fa-box-open"></i> লস্ট অ্যান্ড ফাউন্ড'
        },
        hi: {
            heroBadge: '<i class="fa-solid fa-bolt"></i> पश्चिम बंगाल का नंबर 1 इंजीनियरिंग स्टूडेंट नेटवर्क',
            heroTitle: 'पश्चिम बंगाल के इंजीनियरों के लिए <br><span class="gradient-text">डिजिटल इकोसिस्टम</span>',
            heroDesc: 'कॉलेज जानकारी, सेमेस्टर नोट्स और PYQ, क्रॉस-कॉलेज स्किल हब, डायरेक्ट मैसेजिंग और प्लेसमेंट अपडेट्स—सब एक ही जगह।',
            btnFindPeers: '<i class="fa-solid fa-user-plus"></i> साथी खोजें',
            btnAcademicVault: '<i class="fa-solid fa-folder-tree"></i> एकेडमिक वॉल्ट',
            navColleges: '<i class="fa-solid fa-university"></i> कॉलेज',
            navAcademics: '<i class="fa-solid fa-book-bookmark"></i> पढ़ाई',
            navPeers: '<i class="fa-solid fa-users-viewfinder"></i> पीयर फाइंडर',
            navCommunities: '<i class="fa-solid fa-comments"></i> कम्युनिटी',
            navEvents: '<i class="fa-solid fa-trophy"></i> इवेंट्स और हैकाथॉन',
            navPlacements: '<i class="fa-solid fa-briefcase"></i> प्लेसमेंट',
            navLostFound: '<i class="fa-solid fa-box-open"></i> लॉस्ट एंड फाउंड'
        }
    };

    function updateLanguage(lang) {
        const langData = translations[lang];
        if (langData) {
            document.querySelectorAll('[data-i18n]').forEach(element => {
                const key = element.getAttribute('data-i18n');
                if (langData[key]) {
                    element.innerHTML = langData[key];
                }
            });
        }
    }

    const langSelect = document.getElementById('langSelect');
    if (langSelect) {
        const savedLang = localStorage.getItem('selectedLang') || 'en';
        langSelect.value = savedLang;
        updateLanguage(savedLang);

        langSelect.addEventListener('change', (e) => {
            const selectedLang = e.target.value;
            localStorage.setItem('selectedLang', selectedLang);
            updateLanguage(selectedLang);
        });
    }

    // ==========================================
    // 3. FIREBASE AUTHENTICATION
    // ==========================================
    const loginBtn = document.getElementById("login-btn");
    const logoutBtn = document.getElementById("logout-btn");
    const userProfile = document.getElementById("user-profile");
    const userAvatar = document.getElementById("user-avatar");
    const userName = document.getElementById("user-name");

    if (loginBtn) {
        loginBtn.addEventListener("click", () => {
            signInWithPopup(auth, provider)
                .then((result) => console.log("Logged in:", result.user.displayName))
                .catch((error) => console.error("Login Error:", error));
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            signOut(auth)
                .then(() => console.log("Logged out"))
                .catch((error) => console.error("Logout Error:", error));
        });
    }

    onAuthStateChanged(auth, (user) => {
        if (user) {
            if (loginBtn) loginBtn.classList.add("hidden");
            if (userProfile) userProfile.classList.remove("hidden");

            const name = user.displayName || "User";
            if (userName) userName.textContent = name.split(" ")[0];

            if (userAvatar) {
                const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6366f1&color=fff&bold=true`;
                userAvatar.src = user.photoURL || fallbackAvatar;
                userAvatar.onerror = () => { userAvatar.src = fallbackAvatar; };
            }
        } else {
            if (loginBtn) loginBtn.classList.remove("hidden");
            if (userProfile) userProfile.classList.add("hidden");
        }
    });

});

// ==========================================
// 4. GLOBAL MODAL & CHAT FUNCTIONS
// ==========================================
window.openModal = function(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add('active');
};

window.closeModal = function(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove('active');
};

window.openDirectMessage = function(name) {
    const title = document.getElementById('dmRecipientTitle');
    const dmMessages = document.getElementById('dmMessages');
    if (title) title.innerHTML = `<i class="fa-solid fa-circle text-green"></i> Chat with ${name}`;
    if (dmMessages) {
        dmMessages.innerHTML = `<div class="msg received"><p>Hi! I am ${name}. Feel free to ask any question regarding college or academics.</p></div>`;
    }
};

window.sendDirectMessage = function() {
    const input = document.getElementById('dmInput');
    const text = input ? input.value.trim() : '';
    if (text !== '') {
        const dmMessages = document.getElementById('dmMessages');
        if (dmMessages) {
            dmMessages.insertAdjacentHTML('beforeend', `<div class="msg sent"><p>${text}</p></div>`);
            input.value = '';
            dmMessages.scrollTop = dmMessages.scrollHeight;
        }
    }
};

window.sendCommunityMsg = function() {
    const input = document.getElementById('commInput');
    const text = input ? input.value.trim() : '';
    if (text !== '') {
        const feed = document.getElementById('communityFeed');
        if (feed) {
            feed.insertAdjacentHTML('beforeend', `
                <div class="chat-msg">
                    <div class="avatar" style="background: #10b981;">YOU</div>
                    <div class="msg-content">
                        <span class="sender">You <small>Active Engineer</small></span>
                        <p>${text}</p>
                    </div>
                </div>
            `);
            input.value = '';
            feed.scrollTop = feed.scrollHeight;
        }
    }
};