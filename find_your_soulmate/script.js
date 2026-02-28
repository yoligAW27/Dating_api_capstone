/**
 * Find Your Soulmate - Mock Backend & Frontend Logic
 * Uses localStorage to simulate a database for a fully functional prototype.
 */

// --- Mock Database / API ---
const MockAPI = {
    dbKey: 'soulmate_db',

    // Initial Seed Data
    seedProfiles: [
        { id: 1, username: 'Elena', age: 28, gender: 'female', photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80', bio: 'Art director living between London and Paris. Looking for someone who appreciates the finer things and good espresso.' },
        { id: 2, username: 'Marcus', age: 34, gender: 'male', photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80', bio: 'Tech entrepreneur. Passionate about sailing, vintage watches, and building legacy.' },
        { id: 3, username: 'Sophia', age: 26, gender: 'female', photo: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80', bio: 'Ballet dancer turned finance analyst. I thrive on discipline and elegant chaos.' },
        { id: 4, username: 'Julian', age: 31, gender: 'male', photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80', bio: 'Architect. I appreciate clean lines, minimalist design, and deep conversations over Malbec.' },
        { id: 5, username: 'Isabella', age: 29, gender: 'female', photo: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80', bio: 'Somatic therapist and yoga retreat owner. Seeking a grounded partner for luxury travels.' },
        { id: 6, username: 'Alexander', age: 36, gender: 'male', photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80', bio: 'Investment banker with a penchant for classic cars and weekend getaways to the Alps.' }
    ],

    getData() {
        let data = localStorage.getItem(this.dbKey);
        if (!data) {
            data = {
                users: [],          // Registered users
                currentUser: null,  // Logged in user ID
                swipes: {},         // { userId: { targetId: 'like' | 'pass' } }
                matches: {},        // { userId: [matchId1, matchId2] }
                messages: {},       // { 'id1-id2': [{sender, text, time}] }
                profiles: this.seedProfiles // Global pool to discover
            };
            this.saveData(data);
        } else {
            data = JSON.parse(data);
        }
        return data;
    },

    saveData(data) {
        localStorage.setItem(this.dbKey, JSON.stringify(data));
    },

    resetData() {
        localStorage.removeItem(this.dbKey);
        location.reload();
    },

    register(user) {
        const data = this.getData();
        if (data.users.find(u => u.username === user.username || u.email === user.email)) {
            throw new Error('Username or email already exists.');
        }
        user.id = Date.now();
        if (!user.photo) user.photo = `https://ui-avatars.com/api/?name=${user.username}&background=D4AF37&color=0F1115&size=400`;
        data.users.push(user);
        data.swipes[user.id] = {};
        data.matches[user.id] = [];
        data.currentUser = user.id;
        this.saveData(data);
        return user;
    },

    login(identifier, password) {
        const data = this.getData();
        const user = data.users.find(u => (u.username === identifier || u.email === identifier) && u.password === password);
        if (!user) throw new Error('Invalid credentials.');
        data.currentUser = user.id;
        this.saveData(data);
        return user;
    },

    logout() {
        const data = this.getData();
        data.currentUser = null;
        this.saveData(data);
    },

    getCurrentUser() {
        const data = this.getData();
        if (!data.currentUser) return null;
        return data.users.find(u => u.id === data.currentUser);
    },

    getDiscoverProfiles() {
        const data = this.getData();
        const me = this.getCurrentUser();
        if (!me) return [];

        const mySwipes = data.swipes[me.id] || {};

        // Filter out profiles I've already swiped on, or me
        return data.profiles.filter(p => p.id !== me.id && !mySwipes[p.id]);
    },

    generateMockProfiles() {
        // Adds more random profiles to the mix to keep swiping active
        const data = this.getData();
        const names = ["Chloe", "James", "Mia", "Leo", "Harper", "Oliver", "Amelia", "Lucas"];
        for (let i = 0; i < 3; i++) {
            const isFemale = Math.random() > 0.5;
            const name = names[Math.floor(Math.random() * names.length)];
            data.profiles.push({
                id: Date.now() + i,
                username: name,
                age: Math.floor(Math.random() * (40 - 22) + 22),
                gender: isFemale ? 'female' : 'male',
                photo: `https://ui-avatars.com/api/?name=${name}&background=1c1f26&color=D4AF37&size=400`,
                bio: 'A mysterious new profile added to the Elite network.'
            });
        }
        this.saveData(data);
    },

    swipe(targetId, action) {
        // action: 'like', 'pass', 'superlike'
        const data = this.getData();
        const me = this.getCurrentUser();
        if (!me) return null;

        if (!data.swipes[me.id]) data.swipes[me.id] = {};
        data.swipes[me.id][targetId] = action;

        let isMatch = false;

        if (action === 'like' || action === 'superlike') {
            // Simulate 30% chance they already liked you in the mock db
            const theyLikedMe = Math.random() < 0.3;
            if (theyLikedMe) {
                isMatch = true;
                if (!data.matches[me.id]) data.matches[me.id] = [];
                data.matches[me.id].push(targetId);

                // Initialize chat
                const chatId = this._getChatId(me.id, targetId);
                if (!data.messages[chatId]) data.messages[chatId] = [];
            }
        }

        this.saveData(data);

        if (isMatch) {
            const target = data.profiles.find(p => p.id === targetId);
            return target;
        }
        return null;
    },

    getMatches() {
        const data = this.getData();
        const me = this.getCurrentUser();
        if (!me) return [];

        const matchIds = data.matches[me.id] || [];
        return matchIds.map(id => data.profiles.find(p => p.id === id)).filter(Boolean);
    },

    _getChatId(id1, id2) {
        return [id1, id2].sort().join('-');
    },

    getMessages(targetId) {
        const data = this.getData();
        const me = this.getCurrentUser();
        const chatId = this._getChatId(me.id, targetId);
        return data.messages[chatId] || [];
    },

    sendMessage(targetId, text) {
        const data = this.getData();
        const me = this.getCurrentUser();
        const chatId = this._getChatId(me.id, targetId);
        if (!data.messages[chatId]) data.messages[chatId] = [];

        data.messages[chatId].push({
            sender: me.id,
            text,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        this.saveData(data);

        // Auto reply simulation
        setTimeout(() => {
            const d = this.getData();
            const target = d.profiles.find(p => p.id === targetId);
            d.messages[chatId].push({
                sender: targetId,
                text: `That's fascinating. Tell me more, ${me.username}.`,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            });
            this.saveData(d);

            // Trigger UI update if chat is open
            if (window.currentChatTargetId === targetId) {
                renderMessages(targetId);
            }
        }, 2000);
    },

    getProfileById(id) {
        const data = this.getData();
        return data.profiles.find(p => p.id === id);
    }
};

// --- Global UI State ---
window.currentChatTargetId = null;
let currentDiscoverProfiles = [];

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    const user = MockAPI.getCurrentUser();
    if (user) {
        updateUI(true);
        showSection('discover');
    } else {
        updateUI(false);
        showSection('home');
    }

    // Setup Modals
    window.onclick = function (event) {
        if (event.target == document.getElementById('matchModal')) {
            closeMatchModal();
        }
        if (!event.target.closest('.user-menu')) {
            document.getElementById('dropdownMenu')?.classList.remove('show');
        }
    };
});

// --- Auth Handlers ---
document.getElementById('registerForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = {
        username: document.getElementById('regUsername').value,
        email: document.getElementById('regEmail').value,
        password: document.getElementById('regPassword').value,
        age: document.getElementById('regAge').value,
        gender: document.getElementById('regGender').value,
        seeking: document.getElementById('regSeeking').value,
        bio: document.getElementById('regBio').value,
        photo: document.getElementById('regPhoto').value
    };

    try {
        MockAPI.register(user);
        updateUI(true);
        showToast('Application Approved. Welcome to Elite.', 'success');
        showSection('profile'); // Let them see their created profile
    } catch (err) {
        showToast(err.message, 'error');
    }
});

document.getElementById('loginForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('loginUsername').value;
    const pass = document.getElementById('loginPassword').value;

    try {
        MockAPI.login(user, pass);
        updateUI(true);
        showSection('discover');
    } catch (err) {
        showToast(err.message, 'error');
    }
});

function logout() {
    MockAPI.logout();
    updateUI(false);
    showSection('home');
    showToast('Securely logged out.', 'info');
}

// --- UI Navigation ---
function updateUI(isLoggedIn) {
    const navLinks = document.getElementById('navLinks');
    const mobileNav = document.getElementById('mobileNav');
    const authButtons = document.getElementById('authButtons');
    const userMenu = document.getElementById('userMenu');

    if (isLoggedIn) {
        navLinks.style.display = 'flex';
        authButtons.style.display = 'none';
        userMenu.style.display = 'block';
        if (window.innerWidth <= 768) mobileNav.style.display = 'flex';

        // update avatars
        const me = MockAPI.getCurrentUser();
        document.getElementById('navAvatar').src = me.photo;
        document.getElementById('myProfilePic').src = me.photo;
        document.getElementById('myProfileName').innerText = me.username + ', ' + me.age;
        document.getElementById('myProfileBio').innerText = me.bio;

        const data = MockAPI.getData();
        document.getElementById('statLikes').innerText = Object.keys(data.swipes[me.id] || {}).length;
        document.getElementById('statMatches').innerText = (data.matches[me.id] || []).length;

    } else {
        navLinks.style.display = 'none';
        mobileNav.style.display = 'none';
        authButtons.style.display = 'flex';
        userMenu.style.display = 'none';
    }
}

function showSection(id) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');

    // Update active nav links
    document.querySelectorAll('.nav-item, .mobile-nav-item').forEach(l => l.classList.remove('active'));
    const desktopLink = document.getElementById(`nav-${id}`);
    const mobileLink = document.getElementById(`m-nav-${id}`);
    if (desktopLink) desktopLink.classList.add('active');
    if (mobileLink) mobileLink.classList.add('active');

    // Section specific loads
    if (id === 'discover') loadDiscover();
    if (id === 'matches') loadMatches();
    if (id === 'chat') {
        const matches = MockAPI.getMatches();
        if (matches.length > 0) loadChat(matches[0].id); // Load first chat by default
        else renderChatList();
    }

    window.scrollTo(0, 0);
}

function toggleDropdown() {
    document.getElementById('dropdownMenu').classList.toggle('show');
}

// --- Discover & Swiping ---
function loadDiscover() {
    currentDiscoverProfiles = MockAPI.getDiscoverProfiles();
    renderTopCard();
}

function renderTopCard() {
    const container = document.getElementById('discoverCurrent');
    // Clear existing cards
    container.querySelectorAll('.swipe-card').forEach(c => c.remove());

    if (currentDiscoverProfiles.length === 0) {
        document.getElementById('noMoreProfiles').style.display = 'flex';
        document.getElementById('swipeControls').style.opacity = '0.5';
        document.getElementById('swipeControls').style.pointerEvents = 'none';
        return;
    }

    document.getElementById('noMoreProfiles').style.display = 'none';
    document.getElementById('swipeControls').style.opacity = '1';
    document.getElementById('swipeControls').style.pointerEvents = 'auto';

    // Show top 2 cards for stacking effect
    const toRender = currentDiscoverProfiles.slice(0, 2).reverse();

    toRender.forEach((p, index) => {
        const card = document.createElement('div');
        card.className = 'swipe-card';
        card.id = index === toRender.length - 1 ? 'activeCard' : '';
        // Slight scale down for cards behind
        card.style.transform = index === toRender.length - 1 ? 'scale(1) translateY(0)' : 'scale(0.95) translateY(10px)';
        card.style.zIndex = index;

        card.innerHTML = `
            <img src="${p.photo}" alt="${p.username}">
            <div class="card-info">
                <h3>${p.username} <span class="age">${p.age}</span></h3>
                <p class="bio">${p.bio}</p>
            </div>
        `;
        container.appendChild(card);
    });
}

function handleSwipe(direction) {
    const card = document.getElementById('activeCard');
    if (!card) return;

    // Visual animation
    card.classList.add(direction === 'right' ? 'swipe-right' : 'swipe-left');

    const profile = currentDiscoverProfiles[0];
    const action = direction === 'right' ? 'like' : 'pass';

    setTimeout(() => {
        const match = MockAPI.swipe(profile.id, action);
        currentDiscoverProfiles.shift(); // Remove from queue

        if (match) {
            triggerMatch(match);
        } else {
            renderTopCard();
        }
    }, 300); // Wait for transition
}

function handleSuperLike() {
    const card = document.getElementById('activeCard');
    if (!card) return;
    card.style.transform = 'translateY(-150%) !important';
    card.style.opacity = '0';

    const profile = currentDiscoverProfiles[0];
    setTimeout(() => {
        const match = MockAPI.swipe(profile.id, 'superlike');
        currentDiscoverProfiles.shift();
        if (match) triggerMatch(match);
        else renderTopCard();
    }, 300);
}

// --- Matches ---
function loadMatches() {
    const matches = MockAPI.getMatches();
    const container = document.getElementById('matchesGrid');

    if (matches.length === 0) {
        container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary); padding: 3rem;">No connections yet. Keep swiping.</p>';
        return;
    }

    container.innerHTML = matches.map(m => `
        <div class="match-card" onclick="loadChat(${m.id}); showSection('chat')">
            <img src="${m.photo}" alt="${m.username}">
            <div class="info">${m.username}, ${m.age}</div>
        </div>
    `).join('');
}

function triggerMatch(targetProfile) {
    const me = MockAPI.getCurrentUser();
    document.getElementById('matchMeImg').src = me.photo;
    document.getElementById('matchThemImg').src = targetProfile.photo;
    document.getElementById('matchText').innerHTML = `You and <b>${targetProfile.username}</b> liked each other.`;

    // Set up start chat button
    window.currentMatchId = targetProfile.id;

    document.getElementById('matchModal').style.display = 'block';
}

function closeMatchModal() {
    document.getElementById('matchModal').style.display = 'none';
    renderTopCard(); // Resume swiping
}

function startChatFromMatch() {
    if (window.currentMatchId) {
        loadChat(window.currentMatchId);
        showSection('chat');
    }
}

// --- Chat ---
function renderChatList() {
    const matches = MockAPI.getMatches();
    const list = document.getElementById('chatList');

    list.innerHTML = matches.map(m => {
        const msgs = MockAPI.getMessages(m.id);
        const lastMsg = msgs.length > 0 ? msgs[msgs.length - 1].text : 'Start a conversation';
        const isActive = window.currentChatTargetId === m.id ? 'active' : '';

        return `
        <div class="chat-preview ${isActive}" onclick="loadChat(${m.id})">
            <img src="${m.photo}" class="chat-avatar">
            <div class="chat-preview-text">
                <h4>${m.username}</h4>
                <p>${lastMsg}</p>
            </div>
        </div>
    `}).join('') || '<p style="padding: 1.5rem; color: var(--text-secondary); text-align:center;">No active chats</p>';
}

function loadChat(targetId) {
    window.currentChatTargetId = targetId;
    renderChatList(); // Update active state
    renderMessages(targetId);
}

function renderMessages(targetId) {
    const target = MockAPI.getProfileById(targetId);
    const msgs = MockAPI.getMessages(targetId);
    const me = MockAPI.getCurrentUser();

    const main = document.getElementById('chatMain');

    main.innerHTML = `
        <div class="chat-area-header">
            <img src="${target.photo}" class="chat-avatar" style="width: 40px; height: 40px;">
            <h4>${target.username}</h4>
        </div>
        <div class="messages-area" id="messagesArea">
            ${msgs.map(m => `
                <div class="msg ${m.sender === me.id ? 'sent' : 'received'}">
                    ${m.text}
                </div>
            `).join('')}
        </div>
        <form class="chat-input-area" id="chatForm">
            <input type="text" id="chatInput" placeholder="Type a message..." autocomplete="off" required>
            <button type="submit" class="btn btn-primary" style="padding: 0 1.5rem; border-radius: 50%;"><i class="fa-solid fa-paper-plane"></i></button>
        </form>
    `;

    const msgsArea = document.getElementById('messagesArea');
    msgsArea.scrollTop = msgsArea.scrollHeight;

    document.getElementById('chatForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const text = document.getElementById('chatInput').value;
        if (text.trim()) {
            MockAPI.sendMessage(targetId, text);
            document.getElementById('chatInput').value = '';
            renderMessages(targetId);
            renderChatList();
        }
    });
}

// --- Utilities ---
function showToast(msg, type = 'success') {
    const t = document.getElementById('toast');
    t.innerText = msg;
    t.className = `toast show ${type}`;
    setTimeout(() => t.classList.remove('show'), 3000);
}

// Expose globals for HTML inline handlers
window.MockAPI = MockAPI;
window.showSection = showSection;
window.logout = logout;
window.toggleDropdown = toggleDropdown;
window.handleSwipe = handleSwipe;
window.handleSuperLike = handleSuperLike;
window.closeMatchModal = closeMatchModal;
window.startChatFromMatch = startChatFromMatch;
window.loadChat = loadChat;
window.showToast = showToast;