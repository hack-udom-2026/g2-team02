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
