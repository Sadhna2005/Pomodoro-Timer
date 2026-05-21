// Time state storage structures
let configurations = {
    work: 25 * 60,
    short: 5 * 60,
    long: 15 * 60
};

let currentMode = 'work';
let timeLeft = configurations[currentMode];
let intervalWorkerId = null;

// DOM Elements mapped out
const countdownText = document.getElementById('countdown-text');
const sessionTag = document.getElementById('session-tag');
const primaryActionBtn = document.getElementById('primary-action-btn');
const skipActionBtn = document.getElementById('skip-action-btn');
const modeTabs = document.querySelectorAll('.mode-tab');
const fillLine = document.querySelector('.fill-line');

// Settings Elements
const settingsToggleBtn = document.getElementById('settings-toggle-btn');
const settingsDrawer = document.getElementById('settings-drawer');
const saveSettingsBtn = document.getElementById('save-settings-btn');

// Task Panel Elements
const taskInput = document.getElementById('task-input');
const addTaskBtn = document.getElementById('add-task-btn');
const taskStack = document.getElementById('task-stack');

// Vector Radius Properties Setup
const circumference = 2 * Math.PI * 140;
fillLine.style.strokeDasharray = `${circumference} ${circumference}`;

// Synthetic Web Audio System Engine (No real file assets needed)
function triggerTone(frequency, duration, type = 'sine') {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        oscillator.type = type;
        oscillator.frequency.value = frequency;
        gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + duration);
    } catch(e) { console.log("Audio contexts blocked or unsupported"); }
}

function renderClockUI() {
    const minStr = Math.floor(timeLeft / 60).toString().padStart(2, '0');
    const secStr = (timeLeft % 60).toString().padStart(2, '0');
    const dynamicString = `${minStr}:${secStr}`;
    
    countdownText.textContent = dynamicString;
    document.title = `(${dynamicString}) ZenSpace`;

    // Process percentage completion calculation
    const activeLimit = configurations[currentMode];
    const offsetRatio = activeLimit > 0 ? (timeLeft / activeLimit) : 0;
    fillLine.style.strokeDashoffset = circumference - (offsetRatio * circumference);
}

function processTimerIteration() {
    if (timeLeft > 0) {
        timeLeft--;
        renderClockUI();
    } else {
        triggerTone(520, 0.8, 'triangle'); // Session finished melody segment
        clearInterval(intervalWorkerId);
        intervalWorkerId = null;
        primaryActionBtn.textContent = 'Start';
        alert(`${currentMode === 'work' ? 'Focus block achieved!' : 'Break ended!'} Next block sequence active.`);
        autoSwitchSequence();
    }
}

function toggleTimerEngine() {
    triggerTone(380, 0.05); // Standard click interaction tone
    if (intervalWorkerId) {
        clearInterval(intervalWorkerId);
        intervalWorkerId = null;
        primaryActionBtn.textContent = 'Resume';
    } else {
        intervalWorkerId = setInterval(processTimerIteration, 1000);
        primaryActionBtn.textContent = 'Pause';
    }
}

function autoSwitchSequence() {
    if (currentMode === 'work') {
        applyContextMode('short');
    } else {
        applyContextMode('work');
    }
}

function applyContextMode(targetMode) {
    currentMode = targetMode;
    
    modeTabs.forEach(tab => {
        tab.classList.toggle('active', tab.getAttribute('data-mode') === targetMode);
    });

    // Remap visual color parameters via properties
    if (targetMode === 'work') {
        document.documentElement.style.setProperty('--theme-primary', '#ff6e40');
        document.documentElement.style.setProperty('--theme-glow', 'rgba(255, 110, 64, 0.3)');
        sessionTag.textContent = "Stay Focused";
    } else if (targetMode === 'short') {
        document.documentElement.style.setProperty('--theme-primary', '#2ecc71');
        document.documentElement.style.setProperty('--theme-glow', 'rgba(46, 204, 113, 0.3)');
        sessionTag.textContent = "Short Breath";
    } else {
        document.documentElement.style.setProperty('--theme-primary', '#3498db');
        document.documentElement.style.setProperty('--theme-glow', 'rgba(52, 152, 219, 0.3)');
        sessionTag.textContent = "Deep Recharge";
    }

    if (intervalWorkerId) {
        clearInterval(intervalWorkerId);
        intervalWorkerId = null;
        primaryActionBtn.textContent = 'Start';
    }
    
    timeLeft = configurations[targetMode];
    renderClockUI();
}

// Wire Up Action Triggers
primaryActionBtn.addEventListener('click', toggleTimerEngine);
skipActionBtn.addEventListener('click', () => {
    triggerTone(280, 0.08);
    autoSwitchSequence();
});

modeTabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
        triggerTone(440, 0.04);
        applyContextMode(e.target.getAttribute('data-mode'));
    });
});

// Settings Management Layout Actions
settingsToggleBtn.addEventListener('click', () => {
    settingsDrawer.classList.remove('hidden');
});

saveSettingsBtn.addEventListener('click', () => {
    configurations.work = Math.max(1, parseInt(document.getElementById('input-work').value || 25)) * 60;
    configurations.short = Math.max(1, parseInt(document.getElementById('input-short').value || 5)) * 60;
    configurations.long = Math.max(1, parseInt(document.getElementById('input-long').value || 15)) * 60;
    
    settingsDrawer.classList.add('hidden');
    applyContextMode(currentMode);
});

window.addEventListener('click', (e) => {
    if (e.target === settingsDrawer) settingsDrawer.classList.add('hidden');
});

// Task Management Logic Layout Engine
function pushNewTask() {
    const taskContent = taskInput.value.trim();
    if (!taskContent) return;

    const li = document.createElement('li');
    li.className = 'task-item';
    
    li.innerHTML = `
        <div style="display:flex; align-items:center;">
            <input type="checkbox" class="task-check">
            <span>\${taskContent}</span>
        </div>
        <button class="delete-task">✕</button>
    `;

    // Listeners for interacting dynamically with list items
    li.querySelector('.task-check').addEventListener('change', (e) => {
        li.classList.toggle('done', e.target.checked);
        triggerTone(e.target.checked ? 600 : 300, 0.05);
    });

    li.querySelector('.delete-task').addEventListener('click', () => {
        li.remove();
    });

    taskStack.appendChild(li);
    taskInput.value = '';
}

addTaskBtn.addEventListener('click', pushNewTask);
taskInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') pushNewTask(); });

// App Instantiation Init Calls
timeLeft = configurations[currentMode];
renderClockUI();