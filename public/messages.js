/** Личный кабинет (messages.html): вкладки, «Мои книги» из БД, чат. */
"use strict";

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

// Вкладки
document.querySelectorAll("[data-tab-btn]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const name = btn.dataset.tabBtn;
    document.querySelectorAll("[data-tab-btn]").forEach((b) => b.classList.toggle("active", b === btn));
    document.querySelectorAll("[data-tab-content]").forEach((c) =>
      c.classList.toggle("active", c.dataset.tabContent === name)
    );
  });
});

// Мои книги — из БД (GET /api/books), фильтр по ownerId=anna (текущий пользователь)
async function loadMyBooks() {
  const box = document.querySelector("[data-my-books]");
  if (!box) return;
  try {
    const res = await fetch("/api/books", { cache: "no-store" });
    const books = await res.json();
    const mine = books.filter((b) => b.ownerId === "anna");
    box.innerHTML = "";
    if (!mine.length) {
      box.innerHTML = `<p class="state-empty">У вас пока нет книг.</p>`;
      return;
    }
    mine.forEach((b) => {
      const a = document.createElement("article");
      a.className = "book-card";
      a.innerHTML = `
        <img src="${escapeHtml(b.cover)}"
          ${b.coverSrcset ? `srcset="${escapeHtml(b.coverSrcset)}"` : ""}
          sizes="(max-width: 640px) 92vw, (max-width: 950px) 45vw, 210px"
          width="400" height="533"
          alt="Обложка: ${escapeHtml(b.title)}"
          loading="lazy" decoding="async" />
        <h3>${escapeHtml(b.title)}</h3>
        <p>${escapeHtml(b.author)}</p>
        <button class="btn" type="button">Редактировать</button>
      `;
      box.appendChild(a);
    });
  } catch (err) {
    box.innerHTML = `<p class="state-empty">Не удалось загрузить. Запустите сервер (npm start).</p>`;
  }
}

// Чат (демо)
const dialogs = {
  anna: [
    { who: "them", text: "Здравствуйте! Книга ещё актуальна?" },
    { who: "me", text: "Да, могу передать в центре в субботу." },
  ],
  oleg: [{ who: "them", text: "Спасибо за рекомендацию!" }],
  ira: [{ who: "them", text: "Готова обменяться, см. каталог." }],
};
const messagesList = document.getElementById("messagesList");
function renderDialog(name) {
  if (!messagesList) return;
  messagesList.innerHTML = "";
  (dialogs[name] || []).forEach((m) => {
    const div = document.createElement("div");
    div.className = "msg " + m.who;
    div.textContent = m.text;
    messagesList.appendChild(div);
  });
  messagesList.scrollTop = messagesList.scrollHeight;
}
document.querySelectorAll("[data-dialog]").forEach((b) =>
  b.addEventListener("click", () => {
    document.querySelectorAll("[data-dialog]").forEach((x) => x.classList.toggle("active", x === b));
    renderDialog(b.dataset.dialog);
  })
);
const chatInput = document.getElementById("chatInput");
const sendBtn = document.getElementById("sendMessage");
function send() {
  if (!chatInput || !messagesList) return;
  const text = chatInput.value.trim();
  if (!text) return;
  const div = document.createElement("div");
  div.className = "msg me";
  div.textContent = text;
  messagesList.appendChild(div);
  chatInput.value = "";
  messagesList.scrollTop = messagesList.scrollHeight;
}
sendBtn?.addEventListener("click", send);
chatInput?.addEventListener("keydown", (e) => { if (e.key === "Enter") send(); });

document.addEventListener("DOMContentLoaded", () => {
  loadMyBooks();
  renderDialog("anna");
});
