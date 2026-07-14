// Mögliche Symbole auf den Walzen und ihre jeweiligen Gewinn-Multiplikatoren
// (wird mit dem Einsatz multipliziert, wenn alle drei Walzen gleich sind)
const symbols = ["🎰", "🍒", "🍋", "🍇", "🍌", "🥭","🔔"];
const payouts = { "🎰": 50, "🍒": 10, "🍋": 10, "🍇": 10, "🍌": 10, "🥭": 10, "🔔": 30 };

// Guthaben aus dem localStorage laden (Standard: 100)
let credits = parseInt(localStorage.getItem('slotCredits')) || 100;

let bet = 10;          // aktueller Einsatz
let spinning = false;  // verhindert Mehrfach-Klicks während eine Drehung läuft
localStorage.setItem('slotCredits', credits);

// ===== DOM-Elemente referenzieren =====
const creditsEl = document.getElementById('credits');
const betEl = document.getElementById('bet-display');
const messageEl = document.getElementById('message');
const spinBtn = document.getElementById('spin-btn');
const betMinus10 = document.getElementById('bet-minus-10');
const betMinus100 = document.getElementById('bet-minus-100');
const betMinus1000 = document.getElementById('bet-minus-1000');
const betMinushalb = document.getElementById('bet-minus-/2');
const betMinusmin = document.getElementById('bet-minus-Min');
const betPlus10 = document.getElementById('bet-plus-10');
const betPlus100 = document.getElementById('bet-plus-100');
const betPlus1000 = document.getElementById('bet-plus-1000');
const betPlusdoppel = document.getElementById('bet-plus-x2');
const betPlusmax = document.getElementById('bet-plus-Max');
const escBtn = document.getElementById('esc');
const reels = [document.getElementById('reel0'), document.getElementById('reel1'), document.getElementById('reel2')];

// Toggle-Schalter für Autospin und "1/10 Einsatz automatisch"
const autospinToggle = document.getElementById('autospin');
const autoMaxToggle = document.getElementById('auto-max-einsatz');

updateDisplay();

// Gibt ein zufälliges Symbol aus dem Symbol-Array zurück
function randomSymbol() {
  return symbols[Math.floor(Math.random() * symbols.length)];
}

// Aktualisiert Anzeige von Guthaben & Einsatz und speichert Guthaben dauerhaft
function updateDisplay() {
  creditsEl.textContent = credits;
  betEl.textContent = bet;
  localStorage.setItem('slotCredits', credits);
}

// ===== Einsatz-Buttons (verringern) =====
betMinus10.addEventListener('click', () => {
  if (spinning) return; // während Drehung keine Änderung erlauben
  bet = Math.max(1, bet - 10);
  updateDisplay();
});
betMinus100.addEventListener('click', () => {
  if (spinning) return;
  bet = Math.max(1, bet - 100);
  updateDisplay();
});
betMinus1000.addEventListener('click', () => {
  if (spinning) return;
  bet = Math.max(1, bet - 1000);
  updateDisplay();
});

// Einsatz halbieren
betMinushalb.addEventListener('click', () => {
  if (spinning) return;
  bet = Math.max(1, bet / 2);
  bet = Math.round(bet);
  updateDisplay();
});
// Einsatz auf Minimum (1) setzen
betMinusmin.addEventListener('click', () => {
  if (spinning) return;
  bet = Math.max(1, bet = 1);
  updateDisplay();
});

// ===== Einsatz-Buttons (erhöhen) =====
betPlus10.addEventListener('click', () => {
  if (spinning) return;
  bet = Math.min(1000000000000000000, bet + 10); // Obergrenze verhindert Overflow-Probleme
  updateDisplay();
});

betPlus100.addEventListener('click', () => {
  if (spinning) return;
  bet = Math.min(10000000000000000, bet + 100);
  updateDisplay();
});

betPlus1000.addEventListener('click', () => {
  if (spinning) return;
  bet = Math.min(1000000000000000000, bet + 1000);
  updateDisplay();
});

// Einsatz verdoppeln
betPlusdoppel.addEventListener('click', () => {
  if (spinning) return;
  bet = Math.min(1000000000000000000, bet * 2);
  updateDisplay();
});

// Einsatz auf das gesamte Guthaben setzen (Max)
betPlusmax.addEventListener('click', () => {
  if (spinning) return;
  bet = Math.min(1000000000000000000, bet = credits);
  updateDisplay();
});

// Zurück zum Hauptmenü
escBtn.addEventListener('click', () => {
  window.location.href = "index.html";
});

// Lässt eine einzelne Walze für "duration" Millisekunden schnell durch
// zufällige Symbole "rattern" und liefert am Ende das finale Symbol zurück.
function spinReel(reelEl, duration) {
  return new Promise(resolve => {
    const start = Date.now();
    const interval = setInterval(() => {
      reelEl.textContent = randomSymbol();
      if (Date.now() - start > duration) {
        clearInterval(interval);
        const finalSymbol = randomSymbol();
        reelEl.textContent = finalSymbol;
        resolve(finalSymbol);
      }
    }, 60); // alle 60ms neues Symbol anzeigen -> Dreh-Effekt
  });
}

// Führt eine komplette Spinrunde durch: Einsatz abziehen, Walzen drehen,
// Gewinn berechnen, Highscore speichern.
async function doSpin() {
  if (spinning) return; // Doppelstart verhindern

  // Wenn "1/10 Einsatz" aktiviert ist: Einsatz automatisch auf 10% des Guthabens setzen
  if (autoMaxToggle.checked) {
    bet = credits / 10;
    bet = Math.min(1000000000000, bet);
    bet = Math.max(10, bet);  
    bet = Math.round(bet);
    updateDisplay();
  }

  // Prüfen, ob genug Guthaben für den Einsatz vorhanden ist
  if (credits < bet) {
    messageEl.textContent = "Nicht genug Guthaben!";
    return;
  }

  // Spielzustand: Drehung läuft -> alle Steuerelemente sperren
  spinning = true;
  spinBtn.disabled = true;
  betMinus10.disabled = true;
  betPlus10.disabled = true;
  betMinus100.disabled = true;
  betPlus100.disabled = true;
  betMinus1000.disabled = true;
  betPlus1000.disabled = true;
  betMinushalb.disabled = true;
  betPlusdoppel.disabled = true;
  betMinusmin.disabled = true;
  betPlusmax.disabled = true;

  // Einsatz vom Guthaben abziehen
  credits -= bet;
  updateDisplay();
  messageEl.textContent = "Viel Glück!";

  // Alle drei Walzen gleichzeitig (parallel) drehen, mit unterschiedlicher
  // Dauer, damit sie nacheinander stoppen (Walze 1 zuerst, Walze 3 zuletzt)
  const results = await Promise.all([
    spinReel(reels[0], 600),
    spinReel(reels[1], 900),
    spinReel(reels[2], 1200)
  ]);

  let win = 0;

  // Gewinnauswertung
  if (results[0] === results[1] && results[1] === results[2]) {
    // Alle drei Symbole gleich -> Hauptgewinn nach payouts-Tabelle
    win = bet * payouts[results[0]];
    credits += win;
    messageEl.textContent = "Gewonnen! +" + win + " Guthaben";
  } else if (results[0] === results[1] || results[1] === results[2] || results[0] === results[2]) {
    // Zwei von drei Symbolen gleich -> kleiner Trostgewinn (doppelter Einsatz)
    win = Math.round(bet * 2);
    credits += win;
    messageEl.textContent = "Zwei gleiche! +" + win + " Guthaben";
  } else {
    // Kein Treffer -> Einsatz ist verloren
    messageEl.textContent = "Leider verloren. Nochmal versuchen!";
  }

  // Neuen Kontostand als möglichen Highscore speichern (JSONBin)
  await saveHighscore(credits);

  updateDisplay();

  // Drehung beendet -> Steuerelemente wieder freigeben
  spinning = false;
  spinBtn.disabled = false;
  betPlus10.disabled = false;
  betMinus10.disabled = false;
  betPlus100.disabled = false;
  betMinus100.disabled = false;
  betPlus1000.disabled = false;
  betMinus1000.disabled = false;
  betPlusdoppel.disabled = false;
  betMinushalb.disabled = false;
  betPlusmax.disabled = false;
  betMinusmin.disabled = false;

  // Wenn das Guthaben aufgebraucht ist: kurze Meldung, dann Reset auf 100
  if (credits <= 0) {
    messageEl.textContent = "Guthaben aufgebraucht. Spiel wird zurückgesetzt.";
    setTimeout(() => {
      credits = 100;
      updateDisplay();
    }, 100);
  }

  // Wenn Autospin aktiviert ist: nach 1 Sekunde automatisch nächste Runde starten
  if (autospinToggle.checked) {
    setTimeout(doSpin, 1000);
  }
}

spinBtn.addEventListener('click', doSpin);

// Sobald Autospin aktiviert wird, sofort die erste Runde starten
autospinToggle.addEventListener('change', () => {
  if (autospinToggle.checked) {
    doSpin();
  }
});
