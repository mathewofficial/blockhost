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

const select = document.getElementById("game");
for (const game of games.slice(1)) {
  const tile = document.createElement("button");
  tile.type = "button";
  tile.className = "tile";
  tile.textContent = game.name;
  tile.style.backgroundImage = `linear-gradient(transparent, #000a), ${game.image}`;
  tile.onclick = () => {
    select.value = game.name;
    document.getElementById("start").scrollIntoView();
  };
  document.getElementById("tiles").append(tile);
}

const nameInput = document.getElementById("name");
nameInput.addEventListener("input", () => {
  const clean = nameInput.value.toLowerCase().replace(/[^a-z0-9-]/g, "");
  document.getElementById("sub").textContent = clean || "myserver";
});

document.getElementById("start").addEventListener("submit", (e) => {
  e.preventDefault();
  document.getElementById("note").textContent = "Server creation isn't open yet. Check back soon.";
});

document.getElementById("year").textContent = new Date().getFullYear();
