// Holt die aktuelle Bestenliste (Highscores) vom JSONBin-Server.
// Gibt bei Fehlern ein leeres Array zurück, damit die Seite nicht crasht.
async function getHighscores() {
  try {
    const response = await fetch(JSONBIN_URL + '/latest', {
      headers: { 'X-Access-Key': JSONBIN_ACCESS_KEY }
    });
    const data = await response.json();
    return (data.record && data.record.highscores) ? data.record.highscores : [];
  } catch (e) {
    console.error('Bestenliste konnte nicht geladen werden:', e);
    return [];
  }
}

// Lädt die Highscores und baut daraus die HTML-Tabelle auf der Bestenliste-Seite.
async function renderHighscores() {
  const tbody = document.getElementById('highscore-body');
  const table = document.getElementById('highscore-table');
  const emptyMessage = document.getElementById('empty-message');

  // Während des Ladens: Tabelle verstecken, Ladehinweis anzeigen
  emptyMessage.textContent = 'Bestenliste wird geladen...';
  table.style.display = 'none';
  emptyMessage.style.display = 'block';

  const list = await getHighscores();
  // Liste absteigend nach Punktzahl sortieren -> höchste Punktzahl zuerst
  list.sort((a, b) => b.score - a.score);

  // Tabelle leeren, bevor neue Zeilen eingefügt werden
  tbody.innerHTML = '';

  // Falls es noch keine Einträge gibt: Hinweistext statt Tabelle anzeigen
  if (list.length === 0) {
    table.style.display = 'none';
    emptyMessage.textContent = 'Noch keine Einträge. Spiel eine Runde und gewinne, um hier zu erscheinen!';
    emptyMessage.style.display = 'block';
    return;
  }

  // Es gibt Einträge -> Tabelle anzeigen, Hinweistext verstecken
  table.style.display = '';
  emptyMessage.style.display = 'none';

  // Für jeden Highscore-Eintrag eine Tabellenzeile erzeugen
  list.forEach((entry, index) => {
    const row = document.createElement('tr');

    // Platzierung (Rang) = Index + 1, da Arrays bei 0 starten
    const rankCell = document.createElement('td');
    rankCell.textContent = index + 1;

    const nameCell = document.createElement('td');
    nameCell.textContent = entry.name;

    const scoreCell = document.createElement('td');
    scoreCell.textContent = entry.score;

    row.appendChild(rankCell);
    row.appendChild(nameCell);
    row.appendChild(scoreCell);
    tbody.appendChild(row);
  });
}

// Klick auf "Menu"-Button -> zurück zur Startseite
document.getElementById('esc').addEventListener('click', () => {
  window.location.href = "index.html";
});

// Beim Laden der Seite sofort die Bestenliste anzeigen
renderHighscores();
