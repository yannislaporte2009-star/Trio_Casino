// Guthaben aus dem localStorage laden (Standardwert 100, falls noch nichts gespeichert ist)
let credits = parseInt(localStorage.getItem('slotCredits')) || 100;

const creditsEl = document.getElementById('credits');

// Zeigt das aktuelle Guthaben im Menü an
function updateDisplay() {
  creditsEl.textContent = credits;
}

updateDisplay();


// Fragt den Spielernamen einmalig ab (gleiche Funktion wie in highscore.js,
// hier auf der Startseite nochmal separat definiert)
function getPlayerName() {
  let name = localStorage.getItem('playerName');
  if (!name) {
    try {
      name = prompt("Wie ist dein Name?", "Spieler") || "Spieler";
    } catch (e) {
      name = "Spieler";
    }
    localStorage.setItem('playerName', name);
  }
  return name;
}


// Beim Laden der Startseite direkt nach dem Namen fragen (falls noch nicht bekannt)
getPlayerName();

// ===== Navigation zu den einzelnen Spielen =====

const slotsBTN = document.getElementById('slot-machine');
slotsBTN.addEventListener('click', () => {
  window.location.href = "slots.html";
});

const rouletteBTN = document.getElementById('roulette');
rouletteBTN.addEventListener('click', () => {
  window.location.href = "roulette.html";
});

const blackjackBTN = document.getElementById('blackjack');
blackjackBTN.addEventListener('click', () => {
  window.location.href = "blackjack.html";
});

const highscoreBTN = document.getElementById('highscore-button');
highscoreBTN.addEventListener('click', () => {
  window.location.href = "bestenliste.html";
});
