let goals = 0;
let gps = 0;

const upgrades = {
    t1: { cost: 15, base: 15, yield: 0.1, qty: 0, btn: 'tier-1', txtCost: 'cost-1', txtQty: 'qty-1' },
    t2: { cost: 100, base: 100, yield: 1.0, qty: 0, btn: 'tier-2', txtCost: 'cost-2', txtQty: 'qty-2' },
    t3: { cost: 1100, base: 1100, yield: 8.0, qty: 0, btn: 'tier-3', txtCost: 'cost-3', txtQty: 'qty-3' }
};

// Handle navigation screen swap
document.getElementById('start-btn').onclick = function() {
    document.getElementById('welcome-screen').classList.add('hidden');
    document.getElementById('game-screen').classList.remove('hidden');
};

// Handle clicking the football
document.getElementById('click-ball').onclick = function() {
    goals += 1;
    updateInterface();
};

// Handle upgrade purchases
Object.keys(upgrades).forEach(id => {
    const up = upgrades[id];
    document.getElementById(up.btn).onclick = function() {
        if (goals >= up.cost) {
            goals -= up.cost;
            up.qty++;
            up.cost = Math.floor(up.base * Math.pow(1.15, up.qty));
            calculateGPS();
            updateInterface();
        }
    };
});

function calculateGPS() {
    gps = 0;
    Object.keys(upgrades).forEach(id => {
        const up = upgrades[id];
        gps += up.qty * up.yield;
    });
}

function updateInterface() {
    document.getElementById('ui-score').textContent = Math.floor(goals);
    document.getElementById('ui-gps').textContent = gps.toFixed(1);

    Object.keys(upgrades).forEach(id => {
        const up = upgrades[id];
        document.getElementById(up.txtCost).textContent = up.cost;
        document.getElementById(up.txtQty).textContent = up.qty;

        const element = document.getElementById(up.btn);
        if (goals >= up.cost) {
            element.removeAttribute('disabled');
        } else {
            element.setAttribute('disabled', 'true');
        }
    });
}

// Main game loop (10 frames per second for ultra-smooth rendering)
setInterval(function() {
    if (gps > 0) {
        goals += (gps / 10);
        updateInterface();
    }
}, 100);

// Auto-Save Management
function saveGameData() {
    const payload = {
        goals: goals,
        t1_qty: upgrades.t1.qty,
        t2_qty: upgrades.t2.qty,
        t3_qty: upgrades.t3.qty
    };
    localStorage.setItem('AFLClickerSave_v3', JSON.stringify(payload));
    
    const badge = document.getElementById('save-status');
    badge.textContent = "Progress Saved ✅";
    setTimeout(() => { badge.textContent = "Progress auto-saves to browser"; }, 1200);
}

function loadGameData() {
    const raw = localStorage.getItem('AFLClickerSave_v3');
    if (raw) {
        const data = JSON.parse(raw);
        goals = data.goals || 0;
        upgrades.t1.qty = data.t1_qty || 0;
        upgrades.t2.qty = data.t2_qty || 0;
        upgrades.t3.qty = data.t3_qty || 0;

        Object.keys(upgrades).forEach(id => {
            const up = upgrades[id];
            up.cost = Math.floor(up.base * Math.pow(1.15, up.qty));
        });

        calculateGPS();
        updateInterface();
    }
}

// Save progress automatically every 5 seconds
setInterval(saveGameData, 5000);

// Initialize game on load
loadGameData();
updateInterface();
