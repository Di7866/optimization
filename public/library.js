/**
 * Каталог (library.html). Получает записи из БД через GET /api/books
 * и выводит карточки с оптимизированными изображениями:
 *  - srcset + sizes → браузер выбирает нужную ширину под экран;
 *  - width/height → место резервируется до загрузки (CLS ≈ 0);
 *  - loading="lazy" → карточки ниже первого экрана грузятся при прокрутке;
 *  - alt → доступность.
 */
"use strict";

const API = "/api/books";

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function card(book) {
  const srcset = book.coverSrcset || "";
  const cover = book.cover || "";
  // sizes: на узком экране карточка одна в ряд (~92vw), на широком ~210px.
  const sizes = "(max-width: 640px) 92vw, (max-width: 950px) 45vw, 210px";
  const article = document.createElement("article");
  article.className = "book-card";
  article.dataset.book = "";
  article.dataset.id = String(book.id);
  article.dataset.title = book.title;
  article.dataset.author = book.author;
  article.dataset.genre = book.genre || "";
  article.dataset.lang = book.lang || "";
  article.dataset.condition = book.condition || "";
  // width/height соответствуют соотношению 3:4 из CSS (aspect-ratio) → место резервируется сразу
  article.innerHTML = `
    <img
      src="${escapeHtml(cover)}"
      ${srcset ? `srcset="${escapeHtml(srcset)}"` : ""}
      sizes="${sizes}"
      width="400" height="533"
      alt="Обложка книги: ${escapeHtml(book.title)} — ${escapeHtml(book.author)}"
      loading="lazy"
      decoding="async" />
    <h3>${escapeHtml(book.title)}</h3>
    <p>${escapeHtml(book.author)}</p>
    <div class="book-meta">
      <button class="fav-btn" data-favorite-id="l${book.id}" type="button" aria-label="В избранное">❤</button>
    </div>
    <a class="btn" href="./book-details.html?id=${book.id}">Подробнее</a>
  `;
  return article;
}

async function loadCatalog() {
  const list = document.querySelector("[data-library-list]");
  if (!list) return;
  let books = [];
  try {
    const res = await fetch(API, { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    books = await res.json();
  } catch (err) {
    list.innerHTML = `<p class="state-empty">Не удалось загрузить каталог. Запустите сервер: <code>npm start</code>.</p>`;
    console.error(err);
    return;
  }
  list.innerHTML = "";
  books.forEach((b) => list.appendChild(card(b)));
  if (window.bindFavoriteButtons) window.bindFavoriteButtons(list);
  applyFilters();
}

const searchInput = document.querySelector("[data-live-search]");
const genreInputs = [...document.querySelectorAll("[data-filter-genre]")];
const langInputs = [...document.querySelectorAll("[data-filter-lang]")];
const conditionSelect = document.querySelector("[data-filter-condition]");

function applyFilters() {
  const query = (searchInput?.value || "").trim().toLowerCase();
  const selectedGenres = genreInputs.filter((i) => i.checked).map((i) => i.value);
  const selectedLang = langInputs.find((i) => i.checked)?.value || "all";
  const selectedCondition = conditionSelect?.value || "all";

  document.querySelectorAll("[data-book]").forEach((el) => {
    const title = (el.dataset.title || "").toLowerCase();
    const author = (el.dataset.author || "").toLowerCase();
    const genre = el.dataset.genre || "";
    const lang = el.dataset.lang || "";
    const condition = el.dataset.condition || "";
    const matchQuery = !query || title.includes(query) || author.includes(query);
    const matchGenre = !selectedGenres.length || selectedGenres.includes(genre);
    const matchLang = selectedLang === "all" || selectedLang === lang;
    const matchCond = selectedCondition === "all" || selectedCondition === condition;
    el.style.display = matchQuery && matchGenre && matchLang && matchCond ? "" : "none";
  });
}

searchInput?.addEventListener("input", applyFilters);
genreInputs.forEach((i) => i.addEventListener("change", applyFilters));
langInputs.forEach((i) => i.addEventListener("change", applyFilters));
conditionSelect?.addEventListener("change", applyFilters);

document.addEventListener("DOMContentLoaded", loadCatalog);
