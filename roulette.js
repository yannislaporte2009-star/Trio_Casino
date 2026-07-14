// Liste aller roten Zahlen auf dem Roulette-Rad (0 ist grün, alle anderen
// Zahlen sind entweder rot oder schwarz)
const redNumbers = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];

// Ermittelt die Farbe einer Zahl: grün (nur 0), rot oder schwarz
function getColor(n) {
  if (n === 0) return 'green';
  return redNumbers.includes(n) ? 'red' : 'black';
}

// Guthaben aus dem localStorage laden (Standard: 100)
let credits = parseInt(localStorage.getItem('slotCredits')) || 100;
let bet = 10;                  // aktueller Einsatz
let spinning = false;          // verhindert Mehrfachklicks während des Drehens
let currentBetType = 'color';  // Art der Wette: 'color', 'parity' oder 'number'
let currentChoice = 'red';     // konkrete Auswahl innerhalb der Wettart

// ===== DOM-Elemente referenzieren =====
const creditsEl = document.getElementById('credits');
const betEl = document.getElementById('bet-display');
const messageEl = document.getElementById('message');
const spinBtn = document.getElementById('spin-btn');
const betMinusMin = document.getElementById('bet-minus-Min');
const betMinushalb = document.getElementById('bet-minus-/2');
const betMinus1000 = document.getElementById('bet-minus-1000');
const betMinus100 = document.getElementById('bet-minus-100');
const betMinus10 = document.getElementById('bet-minus-10');
const betPlus10 = document.getElementById('bet-plus-10');
const betPlus100 = document.getElementById('bet-plus-100');
const betPlus1000 = document.getElementById('bet-plus-1000');
const betPlusdoppel = document.getElementById('bet-plus-x2');
const betPlusmax = document.getElementById('bet-plus-Max');
const escBtn = document.getElementById('esc');
const wheelEl = document.getElementById('wheel');
const numberInput = document.getElementById('number-input');
const colorOptions = document.getElementById('color-options');
const parityOptions = document.getElementById('parity-options');
const numberOptions = document.getElementById('number-options');

updateDisplay();

// Aktualisiert Anzeige von Guthaben & Einsatz und speichert Guthaben dauerhaft
function updateDisplay() {
  creditsEl.textContent = credits;
  betEl.textContent = bet;
  localStorage.setItem('slotCredits', credits);
}

// HINWEIS: Diese lokale saveHighscore()-Funktion überschreibt/verdeckt die
// gleichnamige Funktion aus highscore.js, da beide Skripte global sind.
// Sie speichert NUR lokal (localStorage) unter dem Schlüssel 'highscores'
// und NICHT über JSONBin wie bei Slots/Blackjack -> Roulette-Highscores
// landen dadurch nicht in der gemeinsamen Online-Bestenliste.
function saveHighscore(score) {
  let name = localStorage.getItem('playerName');
  if (!name) {
    name = prompt("Wie ist dein Name?", "Spieler") || "Spieler";
    localStorage.setItem('playerName', name);
  }
  const data = localStorage.getItem('highscores');
  const list = data ? JSON.parse(data) : [];
  list.push({ name: name, score: score });
  localStorage.setItem('highscores', JSON.stringify(list));
}

// Zurück zum Hauptmenü
escBtn.addEventListener('click', () => {
  window.location.href = "index.html";
});

// ===== Einsatz-Buttons (verringern) =====
betMinusMin.addEventListener('click', () => {
  if (spinning) return;
  bet = 10; // setzt Einsatz auf Standard-Minimum zurück
  updateDisplay();
});

betMinushalb.addEventListener('click', () => {
  if (spinning) return;
  bet = Math.max(1, Math.floor(bet / 2));
  updateDisplay();
});

betMinus1000.addEventListener('click', () => {
  if (spinning) return;
  bet = Math.max(1, bet - 1000);
  updateDisplay();
});

betMinus100.addEventListener('click', () => {
  if (spinning) return;
  bet = Math.max(1, bet - 100);
  updateDisplay();
});

betMinus10.addEventListener('click', () => {
  if (spinning) return;
  bet = Math.max(1, bet - 1); // Hinweis: Button heißt "-10", zieht aber nur 1 ab
  updateDisplay();
});

// ===== Einsatz-Buttons (erhöhen) =====
betPlus10.addEventListener('click', () => {
  if (spinning) return;
  bet = Math.min(1000000000, bet + 10);
  updateDisplay();
});

betPlus100.addEventListener('click', () => {
  if (spinning) return;
  bet = Math.min(1000000000, bet + 100);
  updateDisplay();
});

betPlus1000.addEventListener('click', () => {
  if (spinning) return;
  bet = Math.min(1000000000, bet + 1000);
  updateDisplay();
});

betPlusdoppel.addEventListener('click', () => {
  if (spinning) return;
  bet = Math.min(1000000000, bet * 2);
  updateDisplay();
});

betPlusmax.addEventListener('click', () => {
  if (spinning) return;
  bet = Math.min(credits, 1000000000);
  updateDisplay();
});

// Wechsel der Wettart (Farbe / Gerade-Ungerade / Zahl) über die Radio-Buttons.
// Blendet den passenden Auswahlbereich ein und setzt eine Standardauswahl.
document.querySelectorAll('input[name="bet-type"]').forEach(radio => {
  radio.addEventListener('change', (e) => {
    currentBetType = e.target.value;
    colorOptions.style.display = currentBetType === 'color' ? '' : 'none';
    parityOptions.style.display = currentBetType === 'parity' ? '' : 'none';
    numberOptions.style.display = currentBetType === 'number' ? '' : 'none';
    if (currentBetType === 'color') currentChoice = 'red';
    if (currentBetType === 'parity') currentChoice = 'even';
    if (currentBetType === 'number') currentChoice = parseInt(numberInput.value) || 0;
    // Aktive Markierung der Auswahl-Buttons zurücksetzen
    document.querySelectorAll('.bet-choice').forEach(b => b.classList.remove('active'));
  });
});

// Klick auf einen Wett-Button (z.B. "Rot", "Gerade") speichert die Auswahl
// und markiert den Button visuell als aktiv
document.querySelectorAll('.bet-choice').forEach(btn => {
  btn.addEventListener('click', () => {
    if (spinning) return;
    currentChoice = btn.dataset.choice;
    btn.parentElement.querySelectorAll('.bet-choice').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// Eingabefeld für die Zahlenwette: Wert auf gültigen Bereich (0-36) begrenzen
numberInput.addEventListener('change', () => {
  let val = Math.min(36, Math.max(0, parseInt(numberInput.value) || 0));
  numberInput.value = val;
  if (currentBetType === 'number') currentChoice = val;
});

// Animiert das Rouletterad: zeigt für "duration" ms schnell wechselnde
// Zufallszahlen an (mit passender Farbe) und liefert am Ende die
// tatsächliche Gewinnzahl zurück (wird separat neu ausgewürfelt).
function spinWheel(duration) {
  return new Promise(resolve => {
    const start = Date.now();
    const interval = setInterval(() => {
      const n = Math.floor(Math.random() * 37); // Zahlen 0-36
      wheelEl.textContent = n;
      wheelEl.style.color = getColor(n) === 'red' ? '#e74c3c' : (getColor(n) === 'black' ? '#000' : '#2ecc71');
      if (Date.now() - start > duration) {
        clearInterval(interval);
        // Finale Ergebniszahl bestimmen und anzeigen
        const finalNumber = Math.floor(Math.random() * 37);
        wheelEl.textContent = finalNumber;
        const c = getColor(finalNumber);
        wheelEl.style.color = c === 'red' ? '#e74c3c' : (c === 'black' ? '#000' : '#2ecc71');
        resolve(finalNumber);
      }
    }, 80); // alle 80ms neue Zahl -> Dreh-Effekt
  });
}

// Startet eine Spielrunde: Einsatz prüfen/abziehen, Rad drehen, auswerten
spinBtn.addEventListener('click', async () => {
  if (spinning) return; // Doppelstart verhindern
  if (credits < bet) {
    messageEl.textContent = "Nicht genug Guthaben!";
    return;
  }
  // Bei Zahlenwette: aktuelle Eingabe aus dem Zahlenfeld übernehmen
  if (currentBetType === 'number') {
    currentChoice = parseInt(numberInput.value) || 0;
  }

  // Spielzustand: Drehung läuft -> Steuerelemente sperren
  spinning = true;
  spinBtn.disabled = true;
  betMinusMin.disabled = true;
  betMinushalb.disabled = true;
  betMinus1000.disabled = true;
  betMinus100.disabled = true;
  betMinus10.disabled = true;
  betPlus10.disabled = true;
  betPlus100.disabled = true;
  betPlus1000.disabled = true;
  betPlusdoppel.disabled = true;
  betPlusmax.disabled = true;

  // Einsatz vom Guthaben abziehen
  credits -= bet;
  updateDisplay();
  messageEl.textContent = "Kugel rollt...";

  // Auf das Ergebnis der Drehanimation warten
  const result = await spinWheel(2000);
  const color = getColor(result);
  let win = 0;

  // Gewinnauswertung je nach gewählter Wettart
  if (currentBetType === 'color' && color === currentChoice) {
    win = bet * 2; // Farbwette: doppelter Einsatz
  } else if (currentBetType === 'parity') {
    const isEven = result !== 0 && result % 2 === 0;
    if ((currentChoice === 'even' && isEven) || (currentChoice === 'odd' && !isEven)) {
      win = bet * 2; // Gerade/Ungerade: doppelter Einsatz
    }
  } else if (currentBetType === 'number' && result === currentChoice) {
    win = bet * 35; // Zahlwette: 35-facher Einsatz (klassische Roulette-Quote)
  }

  if (win > 0) {
    credits += win;
    messageEl.textContent = `Zahl ${result} (${color === 'red' ? 'Rot' : color === 'black' ? 'Schwarz' : 'Grün'}) – Gewonnen! +${win} Guthaben`;
    saveHighscore(win); // Achtung: speichert hier den Gewinn, nicht das Gesamtguthaben
  } else {
    messageEl.textContent = `Zahl ${result} (${color === 'red' ? 'Rot' : color === 'black' ? 'Schwarz' : 'Grün'}) – Leider verloren.`;
  }

  updateDisplay();

  // Drehung beendet -> Steuerelemente wieder freigeben
  spinning = false;
  spinBtn.disabled = false;
  betMinusMin.disabled = false;
  betMinushalb.disabled = false;
  betMinus1000.disabled = false;
  betMinus100.disabled = false;
  betMinus10.disabled = false;
  betPlus10.disabled = false;
  betPlus100.disabled = false;
  betPlus1000.disabled = false;
  betPlusdoppel.disabled = false;
  betPlusmax.disabled = false;

  // Wenn Guthaben aufgebraucht: Meldung anzeigen und nach kurzer Zeit zurücksetzen
  if (credits <= 0) {
    messageEl.textContent = "Guthaben aufgebraucht. Spiel wird zurückgesetzt.";
    setTimeout(() => {
      credits = 100;
      updateDisplay();
    }, 1500);
  }
});
