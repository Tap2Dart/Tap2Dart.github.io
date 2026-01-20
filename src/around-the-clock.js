// =====================================
// POPUP ELEMENTE
// =====================================
const popupOverlaySettings = document.querySelector(".popup-overlay-settings-window");
const popupOverlayWin = document.querySelector(".popup-overlay-win-window");
const content = document.querySelector(".content");

// Win-Popup Elemente
const winTitle = popupOverlayWin.querySelector(".popup-einstellungen-win-window label");
const statsContainer = popupOverlayWin.querySelector(".stats-container-win-window");
const rematchButton = document.getElementById("rematch-button");

// Settings-Popup am Start sichtbar
popupOverlaySettings.style.display = "flex";
popupOverlayWin.style.display = "none";
content.style.pointerEvents = "none";

// Reset Button
document.getElementById("button-reset").addEventListener("click", () => {
    // Win-Popup schließen, falls offen
    popupOverlayWin.style.display = "none";

    // Content deaktivieren
    content.style.pointerEvents = "none";

    // Settings-Popup anzeigen
    popupOverlaySettings.style.display = "flex";

    // Spiel komplett zurücksetzen
    resetGame();
});

// =====================================
// PLAYER AUSWAHL
// =====================================
const playerButtons = document.querySelectorAll(
    "#player-1, #player-2, #player-3, #player-4"
);

const playerContainers = [
    document.getElementById("player-1-container"),
    document.getElementById("player-2-container"),
    document.getElementById("player-3-container"),
    document.getElementById("player-4-container")
];

let selectedPlayerCount = 2;

function updatePlayerButtons(count) {
    playerButtons.forEach((btn, index) => {
        btn.style.backgroundColor = index < count ? "green" : "red";
    });
}

updatePlayerButtons(selectedPlayerCount);

playerButtons.forEach((btn, index) => {
    btn.addEventListener("click", () => {
        selectedPlayerCount = index + 1;
        updatePlayerButtons(selectedPlayerCount);
    });
});

// =====================================
// SPIEL LOGIK
// =====================================
let activePlayers = [];
let currentPlayerIndex = 0;
let gameFinished = false;

// UNDO HISTORY
let actionHistory = [];

class Player {
    constructor(container, name) {
        this.container = container;
        this.name = name;

        this.nextLabel = container.querySelector(".next label");
        this.throwLabels = container.querySelectorAll(".throws label");

        this.currentNumber = 1;
        this.throws = [];
        this.finished = false;

        this.totalThrows = 0;
        this.missThrows = 0;

        this.updateLastThrow();
        this.renderThrows();
    }

    updateLastThrow() {
        if (this.throws.length === 0) {
            // Wenn der Spieler noch keinen Wurf hat, soll die aktuelle Nummer angezeigt werden
            this.nextLabel.textContent = this.currentNumber;
        } else {
            const lastThrow = this.throws[this.throws.length - 1];
            if (lastThrow !== "-") {
                this.nextLabel.textContent = lastThrow;
            }
        }
    }

    renderThrows() {
        this.throwLabels.forEach((label, index) => {
            label.textContent = this.throws[index] ?? "";
        });
    }

    resetThrows() {
        this.throws = [];
        this.renderThrows();
    }

    setActive(active) {
        this.container.classList.toggle("player-active", active);
    }

    hit() {
        if (this.finished || gameFinished || this.throws.length >= 3) return;

        actionHistory.push({
            playerIndex: currentPlayerIndex,
            type: "hit",
            previousNumber: this.currentNumber,
            previousThrows: [...this.throws],
            previousTotal: this.totalThrows,
            previousMiss: this.missThrows,
            wasFinished: this.finished,
            wasGameFinished: gameFinished
        });

        this.throws.push(this.currentNumber);
        this.totalThrows++;

        this.updateLastThrow();

        if (this.currentNumber === 20) {
            this.renderThrows();
            this.finished = true;
            gameFinished = true;
            showWinWindow(this);
            return;
        }

        this.currentNumber++;
        this.renderThrows();

        if (this.throws.length === 3) {
            nextPlayer();
        }
    }

    miss() {
        if (this.finished || gameFinished || this.throws.length >= 3) return;

        actionHistory.push({
            playerIndex: currentPlayerIndex,
            type: "miss",
            previousNumber: this.currentNumber,
            previousThrows: [...this.throws],
            previousTotal: this.totalThrows,
            previousMiss: this.missThrows,
            wasFinished: this.finished,
            wasGameFinished: gameFinished
        });

        this.throws.push("-");
        this.totalThrows++;
        this.missThrows++;

        this.updateLastThrow();
        this.renderThrows();

        if (this.throws.length === 3) {
            nextPlayer();
        }
    }
}

// =====================================
// SPIEL STARTEN (SAVE)
// =====================================
document.getElementById("save-button").addEventListener("click", () => {
    gameFinished = false;

    playerContainers.forEach((container, index) => {
        container.style.visibility =
            index < selectedPlayerCount ? "visible" : "hidden";
    });

    activePlayers = [];

    playerContainers.forEach((container, index) => {
        if (index < selectedPlayerCount) {
            activePlayers.push(
                new Player(container, `Player ${index + 1}`)
            );
        }
    });

    currentPlayerIndex = 0;

    activePlayers.forEach(p => p.setActive(false));
    activePlayers[0]?.setActive(true);

    popupOverlaySettings.style.display = "none";
    content.style.pointerEvents = "auto";
});

// =====================================
// SPIELER WECHSEL
// =====================================
function nextPlayer() {
    activePlayers[currentPlayerIndex].setActive(false);

    currentPlayerIndex =
        (currentPlayerIndex + 1) % activePlayers.length;

    activePlayers[currentPlayerIndex].resetThrows();
    activePlayers[currentPlayerIndex].setActive(true);
}

// =====================================
// HIT / MISS BUTTONS
// =====================================
document.getElementById("button-hit").addEventListener("click", () => {
    activePlayers[currentPlayerIndex]?.hit();
});

document.getElementById("button-miss").addEventListener("click", () => {
    activePlayers[currentPlayerIndex]?.miss();
});

// =====================================
// BACK BUTTON (UNDO)
// =====================================
document.getElementById("button-back").addEventListener("click", undoLastAction);

function undoLastAction() {
    if (actionHistory.length === 0) return;

    const last = actionHistory.pop();
    const player = activePlayers[last.playerIndex];

    if (gameFinished && last.wasGameFinished === false) {
        popupOverlayWin.style.display = "none";
        content.style.pointerEvents = "auto";
    }

    currentPlayerIndex = last.playerIndex;

    activePlayers.forEach(p => p.setActive(false));
    player.setActive(true);

    player.currentNumber = last.previousNumber;
    player.throws = [...last.previousThrows];
    player.totalThrows = last.previousTotal;
    player.missThrows = last.previousMiss;
    player.finished = last.wasFinished;
    gameFinished = last.wasGameFinished;

    player.updateLastThrow();
    player.renderThrows();
}

// =====================================
// WIN WINDOW + STATISTIKEN
// =====================================
function showWinWindow(winner) {
    popupOverlayWin.style.display = "flex";
    content.style.pointerEvents = "none";

    winTitle.textContent = `${winner.name} won!`;
    statsContainer.innerHTML = "";

    const table = document.createElement("table");
    table.style.width = "100%";
    table.style.borderCollapse = "collapse";

    const headerRow = document.createElement("tr");
    ["Player", "Total Throws", "Misses"].forEach(text => {
        const th = document.createElement("th");
        th.textContent = text;
        th.style.padding = "8px";
        th.style.borderBottom = "1px solid #ccc";
        headerRow.appendChild(th);
    });
    table.appendChild(headerRow);

    activePlayers.forEach(player => {
        const row = document.createElement("tr");

        const name = document.createElement("td");
        const total = document.createElement("td");
        const misses = document.createElement("td");

        name.textContent = player.name;
        total.textContent = player.totalThrows;
        misses.textContent = player.missThrows;

        [name, total, misses].forEach(td => {
            td.style.padding = "6px";
            td.style.textAlign = "center";
        });

        row.appendChild(name);
        row.appendChild(total);
        row.appendChild(misses);

        table.appendChild(row);
    });

    statsContainer.appendChild(table);
}

// =====================================
// REMATCH BUTTON
// =====================================
rematchButton.addEventListener("click", () => {
    popupOverlayWin.style.display = "none";
    content.style.pointerEvents = "none";
    popupOverlaySettings.style.display = "flex";
    resetGame();
});

// =====================================
// RESET GAME FUNCTION
// =====================================
function resetGame() {
    gameFinished = false;
    currentPlayerIndex = 0;
    activePlayers = [];
    actionHistory = [];

    playerContainers.forEach(container => {
        container.style.visibility = "visible";
        container.querySelector(".next label").textContent = 1;
        container.querySelectorAll(".throws label").forEach(label => label.textContent = "–");
        container.classList.remove("player-active");
    });

    updatePlayerButtons(selectedPlayerCount);
}
