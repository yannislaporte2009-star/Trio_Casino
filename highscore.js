// ===== JSONBin.io Konfiguration =====
// Diese Werte identifizieren den Online-Speicher (Bin), in dem die
// Bestenliste (Highscores) für alle Spieler gemeinsam abgelegt wird.
const JSONBIN_BIN_ID = '6a3e350dda38895dfe01939c';
const JSONBIN_ACCESS_KEY = '$2a$10$titeiD3M2vVROlysgeWMU.paA12GSjVGUVumB/TaeJ0fGlp2yH6NC';
const JSONBIN_URL = 'https://api.jsonbin.io/v3/b/' + JSONBIN_BIN_ID;

// Fragt den Spielernamen einmalig per Prompt ab und speichert ihn im
// localStorage, damit der Spieler ihn nicht bei jedem Spiel neu eingeben muss.
function getPlayerName() {
  let name = localStorage.getItem('playerName');
  if (!name) {
    try {
      // Browser-Prompt zur Namenseingabe, Standardwert "Spieler"
      name = prompt("Wie ist dein Name?", "Spieler") || "Spieler";
    } catch (e) {
      // Falls prompt() nicht verfügbar ist (z. B. in manchen Umgebungen blockiert)
      name = "Spieler";
    }
    localStorage.setItem('playerName', name);
  }
  return name;
}


// Speichert den aktuellen Kontostand (Credits) des Spielers als Highscore
// in der gemeinsamen JSONBin-Datenbank.
async function saveHighscore(currentCredits) {
  const name = getPlayerName();

  try {
    // 1. Aktuelle Bestenliste vom Server laden
    const getResponse = await fetch(JSONBIN_URL + '/latest', {
      headers: { 'X-Access-Key': JSONBIN_ACCESS_KEY }
    });
    const getData = await getResponse.json();
    const list = (getData.record && getData.record.highscores) ? getData.record.highscores : [];

    // 2. Prüfen, ob der Spieler bereits einen Eintrag hat
    const existingEntry = list.find(entry => entry.name === name);

    if (existingEntry) {
      // Nur aktualisieren, wenn der neue Score höher ist als der alte
      if (currentCredits > existingEntry.score) {
        existingEntry.score = currentCredits;
      } else {
        // Neuer Score ist nicht besser -> nichts speichern, Funktion beenden
        return;
      }
    } else {
      // Spieler ist neu -> neuen Eintrag zur Liste hinzufügen
      list.push({ name: name, score: currentCredits });
    }

    // 3. Aktualisierte Liste zurück zum Server schreiben (überschreibt den Bin-Inhalt)
    await fetch(JSONBIN_URL, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Access-Key': JSONBIN_ACCESS_KEY
      },
      body: JSON.stringify({ highscores: list })
    });
  } catch (e) {
    // Netzwerkfehler o.Ä. werden abgefangen, damit das Spiel nicht abstürzt
    console.error('Highscore konnte nicht gespeichert werden:', e);
  }
}
