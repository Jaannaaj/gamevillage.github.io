const ADMIN_CODE = "SPLLE2026";
const STORAGE_KEY = "gamevillage-custom-games-v2";
const MAX_HTML_SIZE = 500 * 1024;
const BUILTIN_GAMES = [{
  id: "neonjacht",
  title: "Neonjacht",
  description: "Overleef golven neonvijanden, kies upgrades en versla de baas.",
  emoji: "👾",
  category: "Actie",
  art: "art-neon",
  url: "./Neonjacht.html"
}, {
  id: "ijsduel",
  title: "Ijsduel",
  description: "Duw je tegenstanders van het ijs en win het duel.",
  emoji: "⛸️",
  category: "Actie",
  art: "art-ice",
  url: "./Ijsduel.html"
}, {
  id: "koekjescraft",
  title: "Koekjescraft",
  description: "Bak koekjes, koop upgrades en bouw je eigen koekjesimperium.",
  emoji: "🍪",
  category: "Idle",
  art: "art-cookie",
  url: "./Koekjescraft.html"
}, {
  id: "lantaarn",
  title: "Lantaarn",
  description: "Vang lichtjes in het donkere bos en ontwijk de schaduwen.",
  emoji: "🏮",
  category: "Actie",
  art: "art-lantern",
  url: "./Lantaarn.html"
}, {
  id: "zombie-arena-3d",
  title: "Zombie Arena 3D",
  description: "Versla golven zombies in een 3D-arena.",
  emoji: "🧟",
  category: "Actie",
  art: "art-zombie",
  url: "./Zombie_Arena_3D.html"
}];

const gameGrid = document.querySelector("#game-grid");
const adminDialog = document.querySelector("#admin-dialog");
const toast = document.querySelector("#toast");
let customGames = loadGames();
let toastTimeout;
let editingGameId = null;

function loadGames() {
  try {
    if (localStorage.getItem("gamevillage-games-cleared-v1") !== "true") {
      localStorage.removeItem("gamevillage-custom-games-v1");
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem("gamevillage-reaction-best");
      localStorage.setItem("gamevillage-games-cleared-v1", "true");
    }
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved.filter(isValidGame) : [];
  } catch (error) {
    console.error("Toegevoegde games konden niet worden geladen:", error);
    return [];
  }
}

function isValidGame(game) {
  return game && typeof game.id === "string" && typeof game.title === "string"
    && typeof game.description === "string"
    && (typeof game.html === "string" || typeof game.url === "string");
}

function saveGames() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customGames));
  } catch (error) {
    console.error("Toegevoegde games konden niet worden opgeslagen:", error);
    showToast("Opslaan mislukt. Mogelijk is de browseropslag vol.");
    return false;
  }
  return true;
}

function addText(parent, tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  parent.append(element);
  return element;
}

function renderGames() {
  gameGrid.replaceChildren();
  const games = [...BUILTIN_GAMES, ...customGames];
  document.querySelector("#game-count").textContent = games.length;
  document.querySelector("#game-count-label").textContent = `${games.length} ${games.length === 1 ? "game" : "games"}`;

  if (!games.length) {
    const emptyState = document.createElement("div");
    emptyState.className = "empty-state";
    addText(emptyState, "h3", "", "De arcade is nog leeg");
    addText(emptyState, "p", "", "Voeg via Admin een game toe en open die daarna op groot scherm.");
    const addButton = addText(emptyState, "button", "button button-primary", "Game toevoegen →");
    addButton.type = "button";
    addButton.addEventListener("click", openAdmin);
    gameGrid.append(emptyState);
  }

  games.forEach((game) => {
    const card = document.createElement("article");
    card.className = "game-card";
    const art = document.createElement("div");
    art.className = `game-card-art ${game.art || "art-custom"}`;
    art.setAttribute("aria-hidden", "true");
    addText(art, "span", "game-emoji", game.emoji || "🎮");
    card.append(art);
    const body = document.createElement("div");
    body.className = "game-card-body";
    const top = document.createElement("div");
    top.className = "game-card-top";
    addText(top, "h3", "", game.title);
    addText(top, "span", "game-tag", game.category || "Community");
    body.append(top);
    addText(body, "p", "", game.description);
    const play = addText(body, "button", "game-play", "Open groot");
    play.type = "button";
    const arrow = document.createElement("span");
    arrow.textContent = "↗";
    play.append(arrow);
    play.addEventListener("click", () => openGameInNewTab(game));
    card.append(body);
    gameGrid.append(card);
  });
  renderAdminGames();
}

function openGameInNewTab(game) {
  if (game.url) {
    let url;
    try {
      url = new URL(game.url, window.location.href);
    } catch {
      showToast("Deze game heeft geen geldige URL.");
      return;
    }
    if (!["http:", "https:"].includes(url.protocol)) {
      showToast("Alleen http- en https-game-URL's zijn toegestaan.");
      return;
    }
    openLink(url.href);
    return;
  }

  const documentHtml = `<!doctype html>
<html lang="nl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(game.title)}</title>
  <style>
    html,body{width:100%;height:100%;margin:0;overflow:hidden;background:#10111a}
    iframe{position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;border:0}
    button{position:fixed;z-index:1;top:14px;right:14px;padding:10px 14px;border:1px solid #ffffff44;border-radius:9px;background:#171421d9;color:#fff;font:600 13px sans-serif;cursor:pointer;opacity:.65}
    button:hover,button:focus-visible{opacity:1}
  </style>
</head>
<body>
  <iframe title="${escapeHtml(game.title)}" sandbox="allow-scripts allow-forms allow-pointer-lock" allow="fullscreen; gamepad; pointer-lock" allowfullscreen srcdoc="${escapeHtml(game.html)}"></iframe>
  <button type="button" id="fullscreen">⛶ Volledig scherm</button>
  <script>document.querySelector("#fullscreen").addEventListener("click",()=>document.documentElement.requestFullscreen());</script>
</body>
</html>`;
  const gameUrl = URL.createObjectURL(new Blob([documentHtml], { type: "text/html" }));
  openLink(gameUrl);
  window.setTimeout(() => URL.revokeObjectURL(gameUrl), 60_000);
}

function openLink(url) {
  const link = document.createElement("a");
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  document.body.append(link);
  link.click();
  link.remove();
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function renderAdminGames() {
  const list = document.querySelector("#admin-game-list");
  list.replaceChildren();
  if (!customGames.length) {
    addText(list, "li", "", "Nog geen games toegevoegd.");
    return;
  }
  customGames.forEach((game) => {
    const item = document.createElement("li");
    addText(item, "span", "", game.title);
    const actions = document.createElement("div");
    actions.className = "admin-game-actions";
    const edit = addText(actions, "button", "edit-game", "Wijzig");
    edit.type = "button";
    edit.addEventListener("click", () => editGame(game));
    const remove = addText(item, "button", "delete-game", "Verwijder");
    remove.type = "button";
    remove.addEventListener("click", () => {
      customGames = customGames.filter((itemGame) => itemGame.id !== game.id);
      if (saveGames()) {
        if (editingGameId === game.id) resetGameForm();
        renderGames();
        showToast("Game verwijderd.");
      }
    });
    actions.append(remove);
    item.append(actions);
    list.append(item);
  });
}

function editGame(game) {
  editingGameId = game.id;
  document.querySelector("#new-game-title").value = game.title;
  document.querySelector("#new-game-description").value = game.description;
  document.querySelector("#new-game-emoji").value = game.emoji || "🎮";
  document.querySelector("#new-game-url").value = game.url || "";
  document.querySelector("#new-game-file").value = "";
  document.querySelector("#upload-filename").textContent = game.html
    ? "Huidige HTML-game behouden of vervangen"
    : "Maximaal 500 KB";
  document.querySelector("#add-game-submit").textContent = "Wijzigingen opslaan";
  document.querySelector("#cancel-game-edit").hidden = false;
  document.querySelector("#add-error").textContent = "";
  document.querySelector("#new-game-title").focus();
}

function resetGameForm() {
  editingGameId = null;
  document.querySelector("#add-game-form").reset();
  document.querySelector("#add-error").textContent = "";
  document.querySelector("#upload-filename").textContent = "Maximaal 500 KB";
  document.querySelector("#add-game-submit").textContent = "Game toevoegen ＋";
  document.querySelector("#cancel-game-edit").hidden = true;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("show"), 2800);
}

function clearErrors() {
  document.querySelector("#login-error").textContent = "";
  document.querySelector("#add-error").textContent = "";
}

function openAdmin() {
  clearErrors();
  adminDialog.showModal();
  document.querySelector("#admin-code").focus();
}

document.querySelector("#admin-open").addEventListener("click", openAdmin);
document.querySelector("#admin-open-banner").addEventListener("click", openAdmin);
document.querySelector("[data-close-dialog]").addEventListener("click", () => adminDialog.close());
adminDialog.addEventListener("click", (event) => {
  if (event.target === adminDialog) adminDialog.close();
});

document.querySelector("#admin-login-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const enteredCode = new FormData(event.currentTarget).get("code");
  if (enteredCode !== ADMIN_CODE) {
    document.querySelector("#login-error").textContent = "Die code klopt niet. Probeer het opnieuw.";
    return;
  }
  document.querySelector("#admin-login").hidden = true;
  document.querySelector("#admin-panel").hidden = false;
  renderAdminGames();
  document.querySelector("#new-game-title").focus();
});

document.querySelector("#admin-logout").addEventListener("click", () => {
  document.querySelector("#admin-panel").hidden = true;
  document.querySelector("#admin-login").hidden = false;
  document.querySelector("#admin-login-form").reset();
  clearErrors();
});

document.querySelector("#new-game-file").addEventListener("change", (event) => {
  document.querySelector("#upload-filename").textContent = event.currentTarget.files[0]?.name || "Maximaal 500 KB";
});

document.querySelector("#cancel-game-edit").addEventListener("click", resetGameForm);

document.querySelector("#add-game-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const title = String(data.get("title") || "").trim();
  const description = String(data.get("description") || "").trim() || "Een community-game, toegevoegd aan GameVillage.";
  const emoji = String(data.get("emoji") || "🎮");
  const rawUrl = String(data.get("url") || "").trim();
  const file = document.querySelector("#new-game-file").files[0];
  const editingGame = customGames.find((game) => game.id === editingGameId);
  const error = document.querySelector("#add-error");
  error.textContent = "";

  if (!title) {
    error.textContent = "Vul een naam in voor je game.";
    return;
  }
  if (rawUrl && file) {
    error.textContent = "Kies een game-URL of upload een HTML-bestand, niet allebei.";
    return;
  }
  if (!rawUrl && !file && !editingGame?.html) {
    error.textContent = "Vul een game-URL in of upload een HTML-bestand.";
    return;
  }

  let gameData;
  if (file) {
    if (!/\.html?$/i.test(file.name) || file.size > MAX_HTML_SIZE) {
      error.textContent = "Kies een HTML-bestand van maximaal 500 KB.";
      return;
    }
    gameData = { html: await file.text() };
  } else {
    if (rawUrl) {
      let url;
      try {
        url = new URL(rawUrl);
      } catch {
        error.textContent = "Vul een geldige game-URL in.";
        return;
      }
      if (!["http:", "https:"].includes(url.protocol)) {
        error.textContent = "Alleen http- en https-links zijn toegestaan.";
        return;
      }
      gameData = { url: url.href };
    } else {
      gameData = { html: editingGame.html };
    }
  }

  const game = {
    ...(editingGame || { id: crypto.randomUUID(), category: "Community", art: "art-custom" }),
    title,
    description,
    emoji,
    ...gameData
  };
  const previousGames = customGames;
  customGames = editingGame
    ? customGames.map((item) => item.id === editingGame.id ? game : item)
    : [game, ...customGames];
  if (saveGames()) {
    renderGames();
    resetGameForm();
    showToast(editingGame ? "Game gewijzigd." : "Game toegevoegd aan deze browser!");
  } else {
    customGames = previousGames;
  }
});

renderGames();
