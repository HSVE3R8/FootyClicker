// High-Precision Core Game State Controller
let goals = 0;
let globalGPS = 0;

const catalog = {
    tier1: { currentCost: 15, baseCost: 15, yield: 0.1, qty: 0, domBtn: 'up-1', domCost: 'cost-1', domQty: 'qty-1' },
    tier2: { currentCost: 100, baseCost: 100, yield: 1.0, qty: 0, domBtn: 'up-2', domCost: 'cost-2', domQty: 'qty-2' },
    tier3: { currentCost: 1100, baseCost: 1100, yield: 8.0, qty: 0, domBtn: 'up-3', domCost: 'cost-3', domQty: 'qty-3' },
    tier4: { currentCost: 12000, baseCost: 12000, yield: 47.0, qty: 0, domBtn: 'up-4', domCost: 'cost-4', domQty: 'qty-4' },
    tier5: { currentCost: 130000, baseCost: 130000, yield: 260.0, qty: 0, domBtn: 'up-5', domCost: 'cost-5', domQty: 'qty-5' },
    tier6: { currentCost: 1400000, baseCost: 1400000, yield: 1400.0, qty: 0, domBtn: 'up-6', domCost: 'cost-6', domQty: 'qty-6' }
};

let mpActive = false;
let mpTimerVal = 300;
let mpScoreA = 0;
let mpScoreB = 0;
let mpClockInterval = null;

// Screen Routing Engine
function navigateTo(targetId) {
    document.getElementById('welcome-layer').classList.remove('visible');
    document.getElementById('game-layer').classList.remove('visible');
    document.getElementById('multiplayer-layer').classList.remove('visible');
    document.getElementById(targetId).classList.add('visible');
}

// Global UI Navigation Click Connectors
document.getElementById('btn-start').onclick = function() { navigateTo('game-layer'); };
document.getElementById('btn-goto-mp').onclick = function() { setupMultiplayerGating(); navigateTo('multiplayer-layer'); };
document.getElementById('btn-exit-mp').onclick = function() { cleanUpMultiplayerEngine(); navigateTo('game-layer'); };

// Main Football Tap Connector
document.getElementById('ball-clicker').onclick = function() {
    goals += 1;
    refreshSoloDisplay();
};

// Auto Upgrade Cost Mapping Multiplier Loops
Object.keys(catalog).forEach(id => {
    const item = catalog[id];
    document.getElementById(item.domBtn).onclick = function() {
        if (goals >= item.currentCost) {
            goals -= item.currentCost;
            item.qty++;
            item.currentCost = Math.floor(item.baseCost * Math.pow(1.15, item.qty));
            recalculateGPS();
            refreshSoloDisplay();
        }
    };
});

function recalculateGPS() {
    let exactGPS = 0;
    Object.keys(catalog).forEach(id => { exactGPS += catalog[id].qty * catalog[id].yield; });
    globalGPS = Math.round(exactGPS * 10) / 10; // Fixes broken floating decimals
}

function refreshSoloDisplay() {
    document.getElementById('stat-score').textContent = Math.floor(goals);
    document.getElementById('stat-gps').textContent = globalGPS.toFixed(1);
    Object.keys(catalog).forEach(id => {
        const item = catalog[id];
        document.getElementById(item.domCost).textContent = item.currentCost;
        document.getElementById(item.domQty).textContent = item.qty;
        const el = document.getElementById(item.domBtn);
        if (goals >= item.currentCost) { el.removeAttribute('disabled'); } else { el.setAttribute('disabled', 'true'); }
    });
}

// 10 FPS Native Frame Loop
setInterval(function() {
    if (globalGPS > 0 && !mpActive) {
        goals += (globalGPS / 10);
        refreshSoloDisplay();
    }
}, 100);

// Multiplayer Derby Management Engine
function setupMultiplayerGating() {
    document.getElementById('mp-gate-overlay').style.display = 'flex';
    let totalUpgrades = 0;
    Object.keys(catalog).forEach(id => { totalUpgrades += catalog[id].qty; });
    document.getElementById('mp-bonus-val').textContent = totalUpgrades;
    document.getElementById('mp-clock').textContent = "05:00";
    mpScoreA = 0; mpScoreB = 0;
    document.getElementById('score-team-a').textContent = "0";
    document.getElementById('score-team-b').textContent = "0";
}

document.getElementById('btn-start-derby').onclick = function() {
    document.getElementById('mp-gate-overlay').style.display = 'none';
    runMultiplayerMatch();
};

function runMultiplayerMatch() {
    mpActive = true; mpTimerVal = 300;
    let totalUpgrades = 0;
    Object.keys(catalog).forEach(id => { totalUpgrades += catalog[id].qty; });
    let powerPerClick = 1 + totalUpgrades;

    document.getElementById('target-player-a').onclick = function() { if (!mpActive) return; mpScoreA += powerPerClick; document.getElementById('score-team-a').textContent = mpScoreA; };
    document.getElementById('target-player-b').onclick = function() { if (!mpActive) return; mpScoreB += powerPerClick; document.getElementById('score-team-b').textContent = mpScoreB; };

    mpClockInterval = setInterval(function() {
        mpTimerVal--;
        let minutes = Math.floor(mpTimerVal / 60); let seconds = mpTimerVal % 60;
        document.getElementById('mp-clock').textContent = (minutes < 10 ? "0" : "") + minutes + ":" + (seconds < 10 ? "0" : "") + seconds;
        if (mpTimerVal <= 0) { endMultiplayerMatch(); }
    }, 1000);
}

function endMultiplayerMatch() {
    cleanUpMultiplayerEngine();
    let winner = "It's a Draw!";
    if (mpScoreA > mpScoreB) winner = "Team A Wins the Derby!";
    if (mpScoreB > mpScoreA) winner = "Team B Wins the Derby!";
    alert("Match Over!\n\n" + winner + "\n\nTeam A: " + mpScoreA + " goals\nTeam B: " + mpScoreB + " goals");
    setupMultiplayerGating();
}

function cleanUpMultiplayerEngine() { mpActive = false; if (mpClockInterval) clearInterval(mpClockInterval); document.getElementById('target-player-a').onclick = null; document.getElementById('target-player-b').onclick = null; }

// Secure Local Storage Sync Save System
function writeStorage() {
    if (mpActive) return;
    const bundle = { savedGoals: goals, inventory: {} };
    Object.keys(catalog).forEach(id => { bundle.inventory[id] = catalog[id].qty; });
    localStorage.setItem('AFL_PRO_CLICKER_SAVE', JSON.stringify(bundle));
    const indicator = document.getElementById('save-status');
    indicator.textContent = "Progress Synced ✅";
    setTimeout(() => { indicator.textContent = "Progress securely syncing..."; }, 1500);
}

function readStorage() {
    const payload = localStorage.getItem('AFL_PRO_CLICKER_SAVE');
    if (payload) {
        const package = JSON.parse(payload); goals = package.savedGoals || 0;
        if (package.inventory) { Object.keys(package.inventory).forEach(id => { if (catalog[id]) { catalog[id].qty = package.inventory[id] || 0; catalog[id].currentCost = Math.floor(catalog[id].baseCost * Math.pow(1.15, catalog[id].qty)); } }); }
        recalculateGPS(); refreshSoloDisplay();
    }
}

setInterval(writeStorage, 5000);
readStorage();
refreshSoloDisplay();
