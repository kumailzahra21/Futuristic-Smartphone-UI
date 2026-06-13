// --- SYSTEM LOGCLOCK CONTROLLER ---
function initSystemClock() {
    const timeElements = [document.getElementById('status-time'), document.getElementById('lock-time')];
    const dateElement = document.getElementById('lock-date');

    function update() {
        const d = new Date();
        let hr = String(d.getHours()).padStart(2, '0');
        let min = String(d.getMinutes()).padStart(2, '0');

        timeElements.forEach(el => { if (el) el.innerText = `${hr}:${min}`; });

        if (dateElement) {
            const options = { weekday: 'long', month: 'short', day: 'numeric' };
            dateElement.innerText = d.toLocaleDateString('en-US', options);
        }
    }
    setInterval(update, 1000);
    update();
}

// --- INITIAL STATES & STORAGE ENGINE ---
document.addEventListener("DOMContentLoaded", () => {
    initSystemClock();
    loadDeviceStorage();
    setupSwipeNotificationPanel();
    fetchMockWeatherAndNews();
});

function loadDeviceStorage() {
    if (!localStorage.getItem("POCKET_OS_WALLPAPER")) {
        localStorage.setItem("POCKET_OS_WALLPAPER", "default-dark-purple");
    }
}

// --- AUTHENTICATION LOCKSCREEN DISMISSAL ---
function authenticateUser() {
    triggerDynamicIslandEvent("Unlocked via BioID");
    triggerEdgeLightingEffect("pulse-blue");

    const lockScreen = document.getElementById('lock-screen');
    lockScreen.classList.add('hidden');
}

// --- DYNAMIC ISLAND ENGINE NOTIFIER ---
function triggerDynamicIslandEvent(text) {
    const island = document.getElementById('dynamic-island');
    const islandText = document.getElementById('island-text');

    islandText.innerText = text;
    island.classList.add('expanded');

    setTimeout(() => {
        island.classList.remove('expanded');
    }, 3000);
}

// --- EDGE LIGHT EFFECT DISPATCHER ---
function triggerEdgeLightingEffect(className) {
    const el = document.getElementById('edge-light');
    el.classList.add(className);
    setTimeout(() => el.classList.remove(className), 2500);
}

// --- NOTIFICATION & SWIPE SYSTEM MANAGEMENT ---
let isPanelOpen = false;
function setupSwipeNotificationPanel() {
    const bar = document.getElementById('status-bar');
    const panel = document.getElementById('notification-panel');
    const handle = document.getElementById('panel-handle');

    // Simple Click and Touch Toggle listeners for web desktop/mobile emulation
    document.querySelector('.status-bar').addEventListener('click', () => {
        panel.classList.toggle('open');
    });
    handle.addEventListener('click', () => {
        panel.classList.remove('open');
    });
}

function toggleWifi() {
    const wifi = document.getElementById('wifi-icon');
    if (wifi.innerText === "⚡") {
        wifi.innerText = "❌";
        triggerDynamicIslandEvent("Wi-Fi Disconnected");
    } else {
        wifi.innerText = "⚡";
        triggerDynamicIslandEvent("Wi-Fi Connected");
    }
}

function toggleFlashlight() {
    triggerDynamicIslandEvent("Flashlight Toggled");
}

// --- APPLICATIONS SYSTEM WINDOW WORKSPACE RUNTIME ---
let activeApplicationId = null;

const AppTemplates = {
    phone: `
        <div class="dialer-screen-output" id="db-num"></div>
        <div class="dialer-layout-buttons">
            ${['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map(v => `<button class="dial-btn-cell" onclick="pressPhoneKey('${v}')">${v}</button>`).join('')}
            <button class="dial-btn-cell" style="background:#ef4444" onclick="clearPhoneScreen()">⌫</button>
            <button class="call-btn-trigger" onclick="initiateVoiceCall()">Call</button>
        </div>
        <div class="call-overlay-screen" id="call-overlay" style="display:none;">
            <div class="avatar-frame">👤</div>
            <h2 id="calling-lbl">Connecting...</h2>
            <p>Voice Simulation Mode</p>
            <button class="end-call-trigger" onclick="hangupVoiceCall()">End</button>
        </div>
    `,
    whatsapp: `
        <div class="chat-window-inner" id="wa-root">
            <div class="wa-chat-row" onclick="openTargetContactChat('Kumail Zahra')">
                <div class="wa-avatar">👩‍💻</div>
                <div class="wa-details"><h5>Kumail Zahra (You)</h5><p>Click to open secure window chat</p></div>
            </div>
            <div class="wa-chat-row" onclick="openTargetContactChat('Papa')">
                <div class="wa-avatar">👨‍💼</div>
                <div class="wa-details"><h5>Papa</h5><p>Online</p></div>
            </div>
            <div class="wa-chat-row" onclick="openTargetContactChat('Mma')">
                <div class="wa-avatar">👩</div>
                <div class="wa-details"><h5>Mma</h5><p>Last seen today at 9:15 AM</p></div>
            </div>
        </div>
    `,
    instagram: `
        <div class="insta-reels-view">
            <div class="reel-video-placeholder" style="background: linear-gradient(rgba(0,0,0,0.2), #000), url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=500&q=80') center/cover;">
                <h4>@creative_dev_2026</h4>
                <p>Coding the future mobile layouts in 2026! 🚀 #UIUX #NextGen</p>
                <div class="reel-right-actions">
                    <div>❤️<p style="font-size:10px; text-align:center;">24K</p></div>
                    <div>💬<p style="font-size:10px; text-align:center;">890</p></div>
                    <div>⚡</div>
                </div>
            </div>
        </div>
    `,
    camera: `
        <div style="height:100%; display:flex; flex-direction:column; justify-content:center; align-items:center; background:#000;">
            <div style="width:90%; height:70%; background:#1e293b; border-radius:15px; display:flex; justify-content:center; align-items:center; color:#64748b;">
                [ Live Hardware Camera Feed Placeholder ]
            </div>
            <button style="width:65px; height:65px; background:white; border-radius:50%; border:5px solid #475569; margin-top:20px; cursor:pointer;" onclick="triggerDynamicIslandEvent('Image Captured')"></button>
        </div>
    `,
    gallery: `
        <div style="padding:15px; display:grid; grid-template-columns:repeat(3, 1fr); gap:8px;">
            <div style="background:url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200') center/cover; height:90px; border-radius:8px;"></div>
            <div style="background:url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=200') center/cover; height:90px; border-radius:8px;"></div>
            <div style="background:#3b82f6; height:90px; border-radius:8px; display:flex; align-items:center; justify-content:center;">🎨</div>
        </div>
    `,
    snapchat: `
        <div style="height:100%; background:#fffc00; color:black; display:flex; flex-direction:column; justify-content:center; align-items:center; padding:20px; text-align:center;">
            <h2>👻 Snapchat</h2>
            <p style="margin-top:10px; font-weight:500;">Filters & Streaks simulation module active.</p>
        </div>
    `,
    facebook: `
        <div style="padding:15px;">
            <div style="background:#1e293b; padding:15px; border-radius:12px; margin-bottom:15px;">
                <strong>Facebook Newsroom</strong>
                <p style="font-size:12px; margin-top:5px; opacity:0.8;">WebOS simulation ecosystem is running flawlessly on single process threads.</p>
            </div>
        </div>
    `,
    weather: `
        <div style="padding:30px; text-align:center;">
            <h1 style="font-size:48px;">32°C</h1>
            <h3>Karachi, Pakistan</h3>
            <p style="opacity:0.7; margin-top:10px;">Humidity: 65% | Wind: 12km/h</p>
        </div>
    `,
    game: `
        <div style="padding:20px; text-align:center; height:100%; display:flex; flex-direction:column; justify-content:center;">
            <h3>Mini Clicker Challenge</h3>
            <p style="margin:10px 0;">Score as fast as you can!</p>
            <h1 id="score-lbl">0</h1>
            <button style="background:#ec4899; border:none; padding:15px; border-radius:12px; color:white; font-weight:bold; cursor:pointer;" onclick="incrementMiniGameScore()">CLICK ME</button>
        </div>
    `,
    settings: `
        <div style="padding:15px;">
            <h4>System Settings</h4>
            <div style="background:rgba(255,255,255,0.05); padding:12px; border-radius:10px; margin-top:15px; display:flex; justify-content:between;" onclick="resetLocalStorageDevice()">
                <span>Clear All System Storage Cache</span>
                <span>🗑️</span>
            </div>
        </div>
    `
};

function launchApp(appId) {
    activeApplicationId = appId;
    document.getElementById('sandbox-title').innerText = appId.toUpperCase();
    document.getElementById('sandbox-content-view').innerHTML = AppTemplates[appId];
    document.getElementById('app-sandbox').classList.add('open');
    triggerDynamicIslandEvent(`Open ${appId}`);
}

function exitCurrentApp() {
    document.getElementById('app-sandbox').classList.remove('open');
    activeApplicationId = null;
}

function returnToHome() {
    exitCurrentApp();
    document.getElementById('notification-panel').classList.remove('open');
}

// --- APPS CUSTOM LOGIC FUNCTIONS (GLOBAL CONTROLLERS) ---

// Phone Dialer Custom System Actions
let currentDialedNumber = "";
function pressPhoneKey(val) {
    if (currentDialedNumber.length < 15) {
        currentDialedNumber += val;
        document.getElementById('db-num').innerText = currentDialedNumber;
    }
}
function clearPhoneScreen() {
    currentDialedNumber = currentDialedNumber.slice(0, -1);
    document.getElementById('db-num').innerText = currentDialedNumber;
}
function initiateVoiceCall() {
    if (!currentDialedNumber) currentDialedNumber = "Unknown System Contact";
    document.getElementById('calling-lbl').innerText = currentDialedNumber;
    document.getElementById('call-overlay').style.display = "flex";
}
function hangupVoiceCall() {
    document.getElementById('call-overlay').style.display = "none";
    currentDialedNumber = "";
    document.getElementById('db-num').innerText = "";
}

// WhatsApp Dynamic Conversations Injector Thread
function openTargetContactChat(name) {
    const waRoot = document.getElementById('wa-root');
    waRoot.innerHTML = `
        <div class="wrapper" style="display:flex; flex-direction:column; height:100%;">
            <div style="background:#202c33; padding:10px; font-weight:bold; display:flex; gap:10px; align-items:center;">
                <span onclick="launchApp('whatsapp')" style="cursor:pointer; color:#00a884;">◀ ChatList</span>
                <span>${name}</span>
            </div>
            <div class="chat-messages-log" id="msg-box-log">
                <div class="msg-bubble received">Assalam o Alaikum! Kaise ho?</div>
            </div>
            <div class="chat-input-row">
                <input type="text" id="wa-text-input" placeholder="Type text message...">
                <button onclick="sendWaSimulatedMessage()">➔</button>
            </div>
        </div>
    `;
}

function sendWaSimulatedMessage() {
    const input = document.getElementById('wa-text-input');
    if (!input.value.trim()) return;

    const log = document.getElementById('msg-box-log');
    const bubble = document.createElement('div');
    bubble.className = "msg-bubble sent";
    bubble.innerText = input.value;
    log.appendChild(bubble);

    input.value = "";
    log.scrollTop = log.scrollHeight;
}

// Mini Game Runtime Tracker State
let gameScore = 0;
function incrementMiniGameScore() {
    gameScore++;
    document.getElementById('score-lbl').innerText = gameScore;
}

// --- EXTERNAL WIDGET MOCK REFRESH OVERRIDES ---
function fetchMockWeatherAndNews() {
    const newsTracks = [
        "Ecosystem Engine running v4.28.",
        "Quantum processors integrated smoothly.",
        "UI matrix architecture complete."
    ];
    document.getElementById('trending-feed').innerText = newsTracks[Math.floor(Math.random() * newsTracks.length)];
}

function resetLocalStorageDevice() {
    localStorage.clear();
    alert("System storage flushed successfully.");
    location.reload();
}