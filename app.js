"use strict";

const storageKey = "simple-todo-list.tasks.v1";
const form = document.querySelector("#task-form");
const input = document.querySelector("#task-text");
const inputError = document.querySelector("#input-error");
const storageError = document.querySelector("#storage-error");
const list = document.querySelector("#tasks");
const empty = document.querySelector("#empty");
const count = document.querySelector("#task-count");

function showStorageError(message) {
  storageError.textContent = message;
  storageError.hidden = !message;
}

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    if (!Array.isArray(saved)) throw new TypeError("Invalid task list");
    return saved.filter(task =>
      task && typeof task.text === "string" && task.text.trim() &&
      typeof task.done === "boolean"
    );
  } catch {
    showStorageError("Не удалось загрузить сохранённые задачи.");
    return [];
  }
}

const tasks = loadTasks();

function saveTasks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    showStorageError("");
  } catch {
    showStorageError("Не удалось сохранить задачи в браузере.");
  }
}

function updateSummary() {
  empty.hidden = tasks.length > 0;
  const completed = tasks.filter(task => task.done).length;
  count.textContent = `Выполнено ${completed} из ${tasks.length}`;
}

function appendTask(task) {
  const row = document.createElement("li");
  const label = document.createElement("label");
  const checkbox = document.createElement("input");
  const text = document.createElement("span");
  const remove = document.createElement("button");

  checkbox.type = "checkbox";
  checkbox.checked = task.done;
  text.textContent = task.text;
  remove.type = "button";
  remove.className = "delete";
  remove.textContent = "Удалить";
  remove.setAttribute("aria-label", `Удалить задачу «${task.text}»`);

  checkbox.addEventListener("change", () => {
    task.done = checkbox.checked;
    saveTasks();
    updateSummary();
  });

  remove.addEventListener("click", () => {
    const nextRow = row.nextElementSibling ?? row.previousElementSibling;
    tasks.splice(tasks.indexOf(task), 1);
    row.remove();
    saveTasks();
    updateSummary();
    (nextRow?.querySelector("button") ?? input).focus();
  });

  label.append(checkbox, text);
  row.append(label, remove);
  list.append(row);
}

function clearInputError() {
  inputError.hidden = true;
  input.removeAttribute("aria-invalid");
}

input.addEventListener("input", clearInputError);

form.addEventListener("submit", event => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    inputError.hidden = false;
    input.setAttribute("aria-invalid", "true");
    input.focus();
    return;
  }

  const task = { text, done: false };
  tasks.push(task);
  appendTask(task);
  saveTasks();
  updateSummary();
  form.reset();
  clearInputError();
  input.focus();
});

tasks.forEach(appendTask);
updateSummary();
