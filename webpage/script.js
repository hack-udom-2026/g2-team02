const wolves = [];
const wolfCount = 2;

function screenFromSvg(sx, sy) {
  const scale = Math.max(window.innerWidth / 1200, window.innerHeight / 800);
  return {
    x: (window.innerWidth - 1200 * scale) / 2 + sx * scale,
    y: (window.innerHeight - 800 * scale) / 2 + sy * scale
  };
}

function bankEdges(side) {
  const riverLeft = screenFromSvg(545, 465).x;
  const riverRight = screenFromSvg(705, 465).x;
  return side === 0
    ? [0, Math.min(window.innerWidth, riverLeft)]
    : [Math.max(0, riverRight), window.innerWidth];
}

function boundsFor(wolf) {
  const [leftEdge, rightEdge] = bankEdges(wolf.side);
  const minX = leftEdge - 155 * (1 - wolf.size);
  const maxX = Math.max(minX, rightEdge - 155 * (1 + wolf.size));
  return { minX, maxX };
}

for (let i = 0; i < wolfCount; i++) {
  const el = document.createElement("div");
  el.className = "wolf";
  const sprite = document.createElement("div");
  sprite.className = "wolf-sprite";
  sprite.style.animationDelay = `-${Math.random() * 0.4}s`;
  el.appendChild(sprite);
  document.body.prepend(el);
  const side = i % 2;
  const [leftEdge, rightEdge] = bankEdges(side);
  const size = Math.min(0.5 + Math.random() * 0.6, Math.max(0.2, (rightEdge - leftEdge) / 310));
  const wolf = {
    el,
    x: 0,
    groundOffset: i * 35 + Math.random() * 20,
    size,
    side,
    direction: Math.random() < 0.5 ? -1 : 1,
    speed: 40 + Math.random() * 80
  };
  const { minX, maxX } = boundsFor(wolf);
  wolf.x = minX + Math.random() * (maxX - minX);
  wolves.push(wolf);
}

const keys = new Set();

window.addEventListener("keydown", (event) => {
  if (event.target.tagName === "INPUT") return;
  if (event.key.startsWith("Arrow")) {
    keys.add(event.key);
    event.preventDefault();
  }
});

window.addEventListener("keyup", (event) => keys.delete(event.key));

let lastTime = 0;
function animateDinos(time) {
  const seconds = Math.min((time - lastTime) / 1000, 0.1);
  lastTime = time;
  const grass = screenFromSvg(0, 465).y;
  const maxGroundOffset = Math.max(0, Math.min(120, window.innerHeight - grass - 10));
  wolves.forEach((wolf, index) => {
    const keySpeed = 140;
    let dx = wolf.direction * wolf.speed * seconds;
    if (index === 0 && keys.has("ArrowLeft")) dx = -keySpeed * seconds;
    if (index === 0 && keys.has("ArrowRight")) dx = keySpeed * seconds;
    if (index === 0 && keys.has("ArrowUp")) wolf.groundOffset -= keySpeed * seconds;
    if (index === 0 && keys.has("ArrowDown")) wolf.groundOffset += keySpeed * seconds;
    wolf.groundOffset = Math.max(0, Math.min(wolf.groundOffset, maxGroundOffset));

    const { minX, maxX } = boundsFor(wolf);
    wolf.x += dx;
    if (wolf.x <= minX || wolf.x >= maxX) {
      wolf.x = Math.max(minX, Math.min(wolf.x, maxX));
      dx = -dx;
    }
    if (dx !== 0) wolf.direction = dx > 0 ? 1 : -1;
    const y = grass + wolf.groundOffset - 110 - 102 * wolf.size;
    wolf.el.style.transform = `translate(${wolf.x}px, ${y}px) scale(${wolf.size}) scaleX(${-wolf.direction})`;
  });
  requestAnimationFrame(animateDinos);
}
requestAnimationFrame(animateDinos);

const form = document.getElementById("homework-form");
const input = document.getElementById("homework-input");
const list = document.getElementById("homework-list");

let items = [];

async function loadItems() {
  const res = await fetch("/api/items");
  items = await res.json();
  render();
}

function render() {
  list.replaceChildren();
  items.forEach((item) => {
    const li = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = item.title;
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "edit-button";
    editButton.textContent = "แก้ไข";
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "ลบ";
    deleteButton.addEventListener("click", async () => {
      await fetch(`/api/items/${item.id}`, { method: "DELETE" });
      loadItems();
    });
    editButton.addEventListener("click", () => {
      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.value = item.title;
      const saveButton = document.createElement("button");
      saveButton.type = "button";
      saveButton.textContent = "บันทึก";
      saveButton.addEventListener("click", async () => {
        const newTitle = editInput.value.trim();
        if (!newTitle) return;
        await fetch(`/api/items/${item.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: newTitle })
        });
        loadItems();
      });
      li.replaceChildren(editInput, saveButton);
      editInput.focus();
    });
    li.append(text, editButton, deleteButton);
    list.appendChild(li);
  });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = input.value.trim();
  if (!title) return;
  await fetch("/api/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title })
  });
  input.value = "";
  loadItems();
});

loadItems();
