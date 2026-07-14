// Kartenfarben (Symbole) und Kartenwerte für ein Standard-Kartendeck
const suits = ['♠', '♥', '♦', '♣'];
const ranks = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];

// Guthaben aus dem localStorage laden (Standard: 100)
let credits = parseInt(localStorage.getItem('slotCredits')) || 100;
let bet = 10;             // aktueller Einsatz
let deck = [];             // aktuelles Kartendeck
let playerHand = [];       // Karten des Spielers
let dealerHand = [];       // Karten des Dealers
let roundActive = false;   // true, solange eine Runde läuft

// ===== DOM-Elemente referenzieren =====
const creditsEl = document.getElementById('credits');
const betEl = document.getElementById('bet-display');
const messageEl = document.getElementById('message');
const escBtn = document.getElementById('esc');
const betMinus10 = document.getElementById('bet-minus-10');
const betMinus100 = document.getElementById('bet-minus-100');
const betMinus1000 = document.getElementById('bet-minus-1000');
const betMinushalb = document.getElementById('bet-minus-halb');
const betMinusMin = document.getElementById('bet-minus-Min');
const betPlus10 = document.getElementById('bet-plus-10');
const betPlus100 = document.getElementById('bet-plus-100');
const betPlus1000 = document.getElementById('bet-plus-1000');
const betPlusx2 = document.getElementById('bet-plus-x2');
const betPlusMax = document.getElementById('bet-plus-Max');
const dealBtn = document.getElementById('deal-btn');
const hitBtn = document.getElementById('hit-btn');
const standBtn = document.getElementById('stand-btn');
const playerHandEl = document.getElementById('player-hand');
const dealerHandEl = document.getElementById('dealer-hand');
const playerScoreEl = document.getElementById('player-score');
const dealerScoreEl = document.getElementById('dealer-score');

updateDisplay();

// Aktualisiert Anzeige von Guthaben & Einsatz und speichert Guthaben dauerhaft
function updateDisplay() {
  creditsEl.textContent = credits;
  betEl.textContent = bet;
  localStorage.setItem('slotCredits', credits);
}

// Zurück zum Hauptmenü
escBtn.addEventListener('click', () => {
  window.location.href = "index.html";
});
// ACHTUNG: hier wird "window.location.ref" statt "window.location.href"
// verwendet -> das ist ein Tippfehler und bewirkt KEINE Weiterleitung!
escBtn.addEventListener('click', () => {
  window.location.ref = "index.html";
});

// ===== Einsatz-Buttons (verringern) =====
betMinus10.addEventListener('click', () => {
  if (roundActive) return; // Einsatz nur änderbar, wenn keine Runde läuft
  bet = Math.max(1, bet - 10);
  updateDisplay();
});

betMinus100.addEventListener('click', () => {
  if (roundActive) return;
  bet = Math.max(1, bet - 100);
  updateDisplay();
});
betMinus1000.addEventListener('click', () => {
  if (roundActive) return;
  bet = Math.max(1, bet - 1000);
  updateDisplay();
});
betMinushalb.addEventListener('click', () => {
  if (roundActive) return;
  bet = Math.max(1, bet / 2);
  bet = Math.round(bet);
  updateDisplay();
});
betMinusMin.addEventListener('click', () => {
  if (roundActive) return;
  bet = Math.max(1, bet = 1); // Einsatz auf Minimum (1) setzen
  updateDisplay();
});

// ===== Einsatz-Buttons (erhöhen) =====
betPlus10.addEventListener('click', () => {
  if (roundActive) return;
  bet = Math.min(1000000000000, bet + 10);
  updateDisplay();
});

betPlus100.addEventListener('click', () => {
  if (roundActive) return;
  bet = Math.min(1000000000000, bet + 100);
  updateDisplay();
});
betPlus1000.addEventListener('click', () => {
  if (roundActive) return;
  bet = Math.min(1000000000000, bet + 1000);
  updateDisplay();
});
betPlusx2.addEventListener('click', () => {
  if (roundActive) return;
  bet = Math.min(1000000000000, bet * 2);
  updateDisplay();
});

betPlusMax.addEventListener('click', () => {
  if (roundActive) return;
  bet = Math.min(credits, 1000000000); // Achtung: Obergrenze niedriger als bei anderen Buttons
  updateDisplay();
});

// Baut ein frisches 52-Karten-Deck (alle Farben x alle Werte) und
// mischt es per Fisher-Yates-Algorithmus zufällig durch.
function buildDeck() {
  deck = [];
  for (const s of suits) {
    for (const r of ranks) {
      deck.push({ rank: r, suit: s });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
}

// Zieht die oberste Karte vom Deck. Falls das Deck leer ist,
// wird automatisch ein neues gemischtes Deck erzeugt.
function drawCard() {
  if (deck.length === 0) buildDeck();
  return deck.pop();
}

// Ermittelt den Punktwert einer einzelnen Karte (Ass = 11, Bildkarten = 10)
function cardValue(card) {
  if (card.rank === 'A') return 11;
  if (['J','Q','K'].includes(card.rank)) return 10;
  return parseInt(card.rank);
}

// Berechnet die Gesamtpunktzahl einer Hand. Asse zählen zunächst als 11,
// werden aber bei Überschreiten von 21 automatisch auf 1 heruntergerechnet
// (Standard-Blackjack-Regel für "weiche" Hände).
function handScore(hand) {
  let score = hand.reduce((sum, c) => sum + cardValue(c), 0);
  let aces = hand.filter(c => c.rank === 'A').length;
  while (score > 21 && aces > 0) {
    score -= 10; // Ass zählt jetzt als 1 statt 11
    aces--;
  }
  return score;
}

// Zeichnet die Karten einer Hand als HTML-Elemente. Bei hideFirst=true wird
// die erste Karte (des Dealers) verdeckt dargestellt, solange die Runde läuft.
function renderHand(hand, el, hideFirst) {
  el.innerHTML = '';
  hand.forEach((card, index) => {
    const cardEl = document.createElement('div');
    cardEl.className = 'card';
    if (hideFirst && index === 0) {
      cardEl.textContent = '🂠'; // Kartenrückseite als Symbol
      cardEl.classList.add('hidden-card');
    } else {
      cardEl.textContent = card.rank + card.suit;
      // Herz und Karo werden rot dargestellt
      if (card.suit === '♥' || card.suit === '♦') {
        cardEl.classList.add('red-card');
      }
    }
    el.appendChild(cardEl);
  });
}

// Zeichnet sowohl Spieler- als auch Dealerhand neu und aktualisiert die
// angezeigten Punktzahlen. Die Dealer-Punktzahl wird als "?" angezeigt,
// solange dessen erste Karte verdeckt ist.
function renderAll(hideDealerFirst) {
  renderHand(playerHand, playerHandEl, false);
  renderHand(dealerHand, dealerHandEl, hideDealerFirst);
  playerScoreEl.textContent = handScore(playerHand);
  dealerScoreEl.textContent = hideDealerFirst ? '?' : handScore(dealerHand);
}

// Startet eine neue Runde, sobald auf "Deal" geklickt wird:
// Einsatz abziehen, neues Deck mischen, je 2 Karten für Spieler und Dealer austeilen.
dealBtn.addEventListener('click', () => {
  if (credits < bet) {
    messageEl.textContent = "Nicht genug Guthaben!";
    return;
  }
  credits -= bet;
  updateDisplay();

  buildDeck();
  playerHand = [drawCard(), drawCard()];
  dealerHand = [drawCard(), drawCard()];
  roundActive = true;

  renderAll(true); // Dealer-Karte 1 bleibt verdeckt
  messageEl.textContent = "Hit oder Stand?";

  // Steuerelemente für die laufende Runde umschalten:
  // Deal sperren, Hit/Stand freigeben, Einsatz-Buttons sperren
  dealBtn.disabled = true;
  hitBtn.disabled = false;
  standBtn.disabled = false;
  betMinus10.disabled = true;
  betMinus100.disabled = true;
  betMinus1000.disabled = true;
  betMinushalb.disabled = true;
  betMinusMin.disabled = true;
  betPlus10.disabled = true;
  betPlus100.disabled = true;
  betPlus1000.disabled = true;
  betPlusx2.disabled = true;
  betPlusMax.disabled = true;

  // Sofortiger Blackjack (21 mit den ersten beiden Karten) -> Runde direkt beenden
  if (handScore(playerHand) === 21) {
    endRound();
  }
});

// "Hit": Spieler zieht eine weitere Karte
hitBtn.addEventListener('click', () => {
  if (!roundActive) return;
  playerHand.push(drawCard());
  renderAll(true);

  // Überkauft (über 21) -> Runde automatisch beenden
  if (handScore(playerHand) > 21) {
    endRound();
  }
});

// "Stand": Spieler nimmt keine weitere Karte -> Runde geht zur Auswertung über
standBtn.addEventListener('click', () => {
  if (!roundActive) return;
  endRound();
});

// Beendet die aktuelle Runde: lässt den Dealer nach Standardregel
// (ziehen bis mindestens 17 Punkte) Karten ziehen, ermittelt den
// Gewinner, verteilt Gewinne und speichert den Highscore.
async function endRound() {
  roundActive = false;
  hitBtn.disabled = true;
  standBtn.disabled = true;

  const playerScore = handScore(playerHand);

  // Dealer zieht nur, wenn der Spieler nicht bereits überkauft hat
  if (playerScore <= 21) {
    while (handScore(dealerHand) < 17) {
      dealerHand.push(drawCard());
    }
  }

  renderAll(false); // jetzt auch die verdeckte Dealer-Karte aufdecken

  const dealerScore = handScore(dealerHand);
  let win = 0;
  let result = "";

  // Gewinnauswertung
  if (playerScore > 21) {
    result = "! Verloren."; // Spieler überkauft
  } else if (dealerScore > 21) {
    win = bet * 2;
    result = "Dealer überzieht! Gewonnen! +" + win;
  } else if (playerScore > dealerScore) {
    win = bet * 2;
    result = "Gewonnen! +" + win;
  } else if (playerScore === dealerScore) {
    win = bet; // Unentschieden -> nur Einsatz zurückerstatten
    result = "Unentschieden. Einsatz zurück.";
  } else {
    result = "Verloren.";
  }

  messageEl.textContent = result;

  if (win > 0) {
    credits += win;
  }

  // Neuen Kontostand als möglichen Highscore speichern (JSONBin)
  await saveHighscore(credits);

  updateDisplay();

  // Steuerelemente für die nächste Runde wieder freigeben
  dealBtn.disabled = false;
  betMinus10.disabled = false;
  betMinus100.disabled = false;
  betMinus1000.disabled = false;
  betMinushalb.disabled = false;
  betMinusMin.disabled = false;
  betPlus10.disabled = false;
  betPlus100.disabled = false;
  betPlus1000.disabled = false;
  betPlusx2.disabled = false;
  betPlusMax.disabled = false;

  // Wenn Guthaben aufgebraucht: Meldung anzeigen und nach kurzer Zeit zurücksetzen
  if (credits <= 0) {
    messageEl.textContent = "Guthaben aufgebraucht. Spiel wird zurückgesetzt.";
    setTimeout(() => {
      credits = 100;
      updateDisplay();
    }, 1500);
  }
}
