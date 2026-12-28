// Blocky textures drawn in the browser, so no image files are needed.
function texture(colors) {
  const c = document.createElement("canvas");
  c.width = c.height = 320;
  const g = c.getContext("2d");
  for (let x = 0; x < 320; x += 10)
    for (let y = 0; y < 320; y += 10) {
      g.fillStyle = colors[Math.floor(Math.random() * colors.length)];
      g.fillRect(x, y, 10, 10);
    }
  return `url(${c.toDataURL()})`;
}

const games = [
  ["Game", ["#f2c4b0", "#e8934a", "#0a84ff", "#1f5cff"]],
  ["Minecraft", ["#f6c6b2", "#f2b89e", "#e8934a", "#c9743a"]],
  ["(Made by:)", ["#0a84ff", "#0066ff", "#1f4fe0", "#2a9bff"]],
  ["(MatMat, Sandy)", ["#e0735c", "#ff6a3d", "#ffd35a", "#b8442a"]],
  ["(and AeTheLion)", ["#ffffff", "#e8e8ea", "#ff9a1f", "#ff8400"]],
  ["Rust", ["#e2664a", "#cd412b", "#8f2f1f", "#f09a6a"]],
].map(([name, colors]) => ({ name, image: texture(colors) }));

const slot = document.getElementById("slot");
const word = document.getElementById("word");
let i = 0;

function show(game) {
  word.textContent = game.name;
  word.style.backgroundImage = game.image;
  slot.style.width = word.offsetWidth + "px";
}
show(games[0]);
document.fonts.ready.then(() => show(games[i]));
addEventListener("resize", () => show(games[i]));

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  setInterval(() => {
    word.classList.add("out");
    setTimeout(() => {
      i = (i + 1) % games.length;
      show(games[i]);
      word.classList.remove("out");
    }, 300);
  }, 2800);
}

for (const game of games.slice(1)) {
  const tile = document.createElement("div");
  tile.className = "tile";
  tile.textContent = game.name;
  tile.style.backgroundImage = `linear-gradient(transparent, #000a), ${game.image}`;
  document.getElementById("tiles").append(tile);
}

document.getElementById("year").textContent = new Date().getFullYear();

// Server status, using the free api.mcsrvstat.us service (answers are cached for 5 minutes).
const result = document.getElementById("result");

function line(tag, text) {
  const el = document.createElement(tag);
  el.textContent = text; // never innerHTML: server text is untrusted
  result.append(el);
}

document.getElementById("check").addEventListener("submit", async (event) => {
  event.preventDefault();
  const address = document.getElementById("address").value.trim();
  const edition = document.getElementById("edition").value;
  const button = event.target.querySelector("button");
  if (!address) return;

  button.disabled = true;
  result.hidden = false;
  result.textContent = "Checking…";

  try {
    const response = await fetch(`https://api.mcsrvstat.us/${edition}3/${encodeURIComponent(address)}`);
    if (!response.ok) throw new Error(response.status);
    const server = await response.json();
    result.textContent = "";

    if (!server.online) {
      line("h3", "🔴 Offline");
      line("p", "No server answered at this address.");
    } else {
      line("h3", "🟢 Online");
      line("p", `${server.players?.online ?? 0} / ${server.players?.max ?? "?"} players`);
      if (server.version) line("p", `Version: ${server.version}`);
      if (server.motd?.clean) line("p", server.motd.clean.join(" "));
      if (server.players?.list) line("p", "Playing: " + server.players.list.map((p) => p.name).join(", "));
    }
  } catch {
    result.textContent = "Couldn't check right now. Try again in a moment.";
  } finally {
    button.disabled = false;
  }
});
