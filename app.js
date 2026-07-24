import { auth, provider } from "./firebase-config.js";

import { signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";



// 1. THEME SWITCHER (LIGHT / DARK)

const themeToggleBtn = document.getElementById('themeToggleBtn');

const themeIcon = document.getElementById('themeIcon');

const htmlTag = document.documentElement;



themeToggleBtn.addEventListener('click', () => {

    if (htmlTag.classList.contains('light')) {

        htmlTag.classList.remove('light');

        htmlTag.classList.add('dark');

        themeIcon.className = 'fa-solid fa-sun';

        localStorage.setItem('edunexus-theme', 'dark');

    } else {

        htmlTag.classList.remove('dark');

        htmlTag.classList.add('light');

        themeIcon.className = 'fa-solid fa-moon';

        localStorage.setItem('edunexus-theme', 'light');

    }

});





// Dark Theme Toggle Logic

const themeToggleBtn = document.getElementById("theme-toggle") || document.querySelector(".fa-moon, .fa-sun")?.parentElement;



if (themeToggleBtn) {

  themeToggleBtn.addEventListener("click", () => {

    const htmlElement = document.documentElement;

   

   

    if (htmlElement.classList.contains("dark")) {

      htmlElement.classList.remove("dark");

      localStorage.setItem("theme", "light");

    } else {

      htmlElement.classList.add("dark");

      localStorage.setItem("theme", "dark");

    }

  });

}





window.addEventListener("DOMContentLoaded", () => {

  const savedTheme = localStorage.getItem("theme");

  if (savedTheme === "dark") {

    document.documentElement.classList.add("dark");

  }

});



// Load saved theme

if (localStorage.getItem('edunexus-theme') === 'dark') {

    htmlTag.classList.remove('light');

    htmlTag.classList.add('dark');

    themeIcon.className = 'fa-solid fa-sun';

}



// MULTI-LANGUAGE TRANSLATION DICTIONARY (EN, BN, HI)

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

        heroDesc: 'কলেজ গাইড, সেমিস্টার নোটস ও PYQ, ক্রাস-কলেজ স্কিল হাব, সরাসরি পিয়ার মেসেজিং এবং প্লেসমেন্ট আপডেট—সব এক প্ল্যাটফর্মে।',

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



// Language Change Function

document.getElementById('langSelect').addEventListener('change', (e) => {

    const selectedLang = e.target.value;

    const langData = translations[selectedLang];



    if (langData) {

        // Find all elements with data-i18n attribute and update content

        document.querySelectorAll('[data-i18n]').forEach(element => {

            const key = element.getAttribute('data-i18n');

            if (langData[key]) {

                element.innerHTML = langData[key];

            }

        });

    }

});



// 3. MODAL HANDLER

function openModal(id) { document.getElementById(id).classList.add('active'); }

function closeModal(id) { document.getElementById(id).classList.remove('active'); }



// 4. LINKEDIN-STYLE DIRECT MESSAGING SYSTEM

function openDirectMessage(userName) {

    document.getElementById('dmRecipientTitle').innerHTML = `<i class="fa-solid fa-circle text-green"></i> Chat with ${userName}`;

    const dmMessages = document.getElementById('dmMessages');

    dmMessages.innerHTML = `<div class="msg received"><p>Hi! I am ${userName}. Feel free to ask any question regarding college or academics.</p></div>`;

}



function sendDirectMessage() {

    const input = document.getElementById('dmInput');

    const text = input.value.trim();

    if (text !== '') {

        const dmMessages = document.getElementById('dmMessages');

        dmMessages.insertAdjacentHTML('beforeend', `<div class="msg sent"><p>${text}</p></div>`);

        input.value = '';

        dmMessages.scrollTop = dmMessages.scrollHeight;

    }

}



// 5. COMMUNITY CHAT SIMULATION

function sendCommunityMsg() {

    const input = document.getElementById('commInput');

    const text = input.value.trim();

    if (text !== '') {

        const feed = document.getElementById('communityFeed');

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





const loginBtn = document.getElementById("login-btn");

const logoutBtn = document.getElementById("logout-btn");

const userProfile = document.getElementById("user-profile");

const userAvatar = document.getElementById("user-avatar");

const userName = document.getElementById("user-name");





loginBtn.addEventListener("click", () => {

  signInWithPopup(auth, provider)

    .then((result) => {

      console.log("Logged in as:", result.user.displayName);

    })

    .catch((error) => console.error("Login Error:", error));

});





logoutBtn.addEventListener("click", () => {

  signOut(auth)

    .then(() => console.log("Logged out successfully"))

    .catch((error) => console.error("Logout Error:", error));

});





onAuthStateChanged(auth, (user) => {

  if (user) {

   

    loginBtn.classList.add("hidden");

    userProfile.classList.remove("hidden");

   

    userAvatar.src = user.photoURL || "https://via.placeholder.com/150";

    userName.textContent = user.displayName.split(" ")[0]; // Displays only first name

  } else {

   

    loginBtn.classList.remove("hidden");

    userProfile.classList.add("hidden");

  }

});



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

   

    if (userAvatar) userAvatar.src = user.photoURL || "https://via.placeholder.com/150";

    if (userName) userName.textContent = user.displayName ? user.displayName.split(" ")[0] : "User";

  } else {

    if (loginBtn) loginBtn.classList.remove("hidden");

    if (userProfile) userProfile.classList.add("hidden");

  }

});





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

   

    if (userName) {

      userName.textContent = user.displayName ? user.displayName.split(" ")[0] : "User";

    }



    if (userAvatar) {

      const name = user.displayName || "User";

     

      userAvatar.src = user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6366f1&color=fff&bold=true`;



      userAvatar.onerror = () => {

        userAvatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6366f1&color=fff&bold=true`;

      };

    }

  } else {

    if (loginBtn) loginBtn.classList.remove("hidden");

    if (userProfile) userProfile.classList.add("hidden");

  }

});





// ==========================================

// 1. DARK / LIGHT THEME TOGGLE LOGIC

// ==========================================

// HTML-এর আইডি বা ক্লাস থেকে বাটন নেওয়া

const themeBtn = document.getElementById("theme-toggle") || document.querySelector(".fa-moon")?.parentElement || document.querySelector(".fa-sun")?.parentElement;



if (themeBtn) {

  themeBtn.addEventListener("click", () => {

    const htmlEl = document.documentElement;

   

    if (htmlEl.classList.contains("dark")) {

      htmlEl.classList.remove("dark");

      htmlEl.classList.add("light");

      localStorage.setItem("theme", "light");

    } else {

      htmlEl.classList.remove("light");

      htmlEl.classList.add("dark");

      localStorage.setItem("theme", "dark");

    }

  });

}



// সেভ করা থিম পেজ লোড হওয়ার পর অ্যাপ্লাই করা

const savedTheme = localStorage.getItem("theme");

if (savedTheme) {

  document.documentElement.classList.remove("light", "dark");

  document.documentElement.classList.add(savedTheme);

}





// ==========================================

// 2. LANGUAGE SELECTOR LOGIC

// ==========================================

const langSelect = document.getElementById("langSelect");



if (langSelect) {

  langSelect.addEventListener("change", (e) => {

    const selectedLang = e.target.value;

    localStorage.setItem("selectedLang", selectedLang);

   

    // যদি তোমার কোডে আগে থেকেই translation object থাকে তবে সেটি কল হবে

    if (typeof updateLanguage === "function") {

      updateLanguage(selectedLang);

    } else {

      // সাধারণ ফলব্যাক পেজ রিলোড বা স্টোরেজ আপডেট

      console.log("Language changed to:", selectedLang);

    }

  });



  // আগের সেভ হওয়া ভাষা সিলেক্টে বসানো

  const savedLang = localStorage.getItem("selectedLang");

  if (savedLang) {

    langSelect.value = savedLang;

  }

}