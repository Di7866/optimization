/** Главная (index.html): слайдер новинок из БД (GET /api/books). */
"use strict";

const API = "/api/books";

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function sliderCard(book) {
  const srcset = book.coverSrcset || "";
  const sizes = "210px";
  const a = document.createElement("article");
  a.className = "book-card";
  a.innerHTML = `
    <img
      src="${escapeHtml(book.cover)}"
      ${srcset ? `srcset="${escapeHtml(srcset)}"` : ""}
      sizes="${sizes}"
      width="400" height="533"
      alt="Обложка книги: ${escapeHtml(book.title)} — ${escapeHtml(book.author)}"
      loading="lazy" decoding="async" />
    <h3>${escapeHtml(book.title)}</h3>
    <p>${escapeHtml(book.author)}</p>
    <div class="book-meta">
      <button class="fav-btn" data-favorite-id="n${book.id}" type="button" aria-label="В избранное">❤</button>
    </div>
    <a class="btn" href="./book-details.html?id=${book.id}">Подробнее</a>
  `;
  return a;
}

document.addEventListener("DOMContentLoaded", async () => {
  const slider = document.querySelector("[data-slider]");
  if (!slider) return;
  try {
    const res = await fetch(API, { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const books = await res.json();
    slider.innerHTML = "";
    books.slice(0, 8).forEach((b) => slider.appendChild(sliderCard(b)));
    if (window.bindFavoriteButtons) window.bindFavoriteButtons(slider);
  } catch (err) {
    slider.innerHTML = `<p class="state-empty">Не удалось загрузить новинки. Запустите сервер: <code>npm start</code>.</p>`;
    console.error(err);
  }
});
