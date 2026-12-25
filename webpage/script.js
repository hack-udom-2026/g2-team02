const form = document.getElementById("homework-form");
const input = document.getElementById("homework-input");
const list = document.getElementById("homework-list");

const items = [
  "ทำแบบฝึกหัดคณิตศาสตร์ บทที่ 3",
  "อ่านภาษาไทย หน้า 45-50",
  "ส่งรายงานวิทยาศาสตร์"
];

function render() {
  list.replaceChildren();
  items.forEach((title, index) => {
    const li = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = title;
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "edit-button";
    editButton.textContent = "แก้ไข";
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "ลบ";
    deleteButton.addEventListener("click", () => {
      items.splice(index, 1);
      render();
    });
    editButton.addEventListener("click", () => {
      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.value = items[index];
      const saveButton = document.createElement("button");
      saveButton.type = "button";
      saveButton.textContent = "บันทึก";
      saveButton.addEventListener("click", () => {
        const newTitle = editInput.value.trim();
        if (!newTitle) return;
        items[index] = newTitle;
        render();
      });
      li.replaceChildren(editInput, saveButton);
      editInput.focus();
    });
    li.append(text, editButton, deleteButton);
    list.appendChild(li);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = input.value.trim();
  if (!title) return;
  items.push(title);
  input.value = "";
  render();
});

render();
