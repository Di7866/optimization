/** Карточка книги (book-details.html). GET /api/books/:id по ?id=. */
"use strict";

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

document.addEventListener("DOMContentLoaded", async () => {
  const coverBox = document.querySelector("[data-detail-cover]");
  const infoBox = document.querySelector("[data-detail-info]");
  const actionsBox = document.querySelector("[data-detail-actions]");
  const id = Number(getQueryParam("id")) || 1;

  try {
    const res = await fetch(`/api/books/${id}`, { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const book = await res.json();

    // Основная обложка: для карточки используем более широкую версию (640w),
    // с srcset на 400w/800w. width/height резервируют место.
    const coverSrc = book.cover || "/images/covers/dawn1-640.webp";
    const srcset = book.coverSrcset || "";
    let galleryHtml = "";
    if (Array.isArray(book.gallery) && book.gallery.length) {
      galleryHtml = `<div class="thumbs">` +
        book.gallery.map((g) => `<img src="${escapeHtml(g)}" width="90" height="60" alt="Дополнительное фото книги" loading="lazy" decoding="async" />`).join("") +
        `</div>`;
    }
    coverBox.innerHTML = `
      <div class="zoom-box">
        <img class="main-cover"
          src="${escapeHtml(coverSrc)}"
          ${srcset ? `srcset="${escapeHtml(srcset)}"` : ""}
          sizes="(max-width: 950px) 90vw, 320px"
          width="400" height="533"
          alt="Обложка книги: ${escapeHtml(book.title)}"
          fetchpriority="high" decoding="async" />
      </div>
      ${galleryHtml}
    `;

    infoBox.innerHTML = `
      <h1>${escapeHtml(book.title)}</h1>
      <p><b>Автор:</b> ${escapeHtml(book.author)}</p>
      <p><b>Год:</b> ${escapeHtml(String(book.year))}</p>
      <p><b>Жанр:</b> ${escapeHtml(book.genre || "—")}</p>
      <p><b>Язык:</b> ${escapeHtml(book.lang || "—")}</p>
      <p><b>Состояние:</b> ${escapeHtml(book.condition || "—")}</p>
      <p>${escapeHtml(book.description || "")}</p>
      <button id="wantReadBtn" class="btn" type="button">Хочу прочитать</button>
    `;

    actionsBox.innerHTML = `
      <h3>Действия</h3>
      <div class="owner">
        <img src="./images/misc/avatar-92.webp" width="46" height="46" alt="Аватар владельца" loading="lazy" />
        <div>
          <b>${escapeHtml(book.ownerName || "Владелец")}</b>
          <p>Рейтинг: ${escapeHtml(String(book.ownerRating || "—"))}</p>
        </div>
      </div>
      <button class="btn" type="button">Написать владельцу</button>
      <button class="btn action-favorite-btn" data-favorite-id="details-${book.id}" type="button">❤ Добавить в избранное</button>
    `;

    if (window.bindFavoriteButtons) window.bindFavoriteButtons(actionsBox);
    bindModal();
  } catch (err) {
    coverBox.innerHTML = `<p class="state-empty">Книга не найдена или сервер недоступен.</p>`;
    console.error(err);
  }
});

function bindModal() {
  const modal = document.getElementById("exchangeModal");
  const openBtn = document.getElementById("wantReadBtn");
  const closeBtn = document.getElementById("closeModal");
  const confirmBtn = document.getElementById("confirmModal");
  if (!modal || !openBtn || !closeBtn || !confirmBtn) return;
  openBtn.addEventListener("click", () => modal.classList.add("open"));
  closeBtn.addEventListener("click", () => modal.classList.remove("open"));
  confirmBtn.addEventListener("click", () => {
    modal.classList.remove("open");
    openBtn.textContent = "Запрос отправлен";
    openBtn.disabled = true;
  });
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("open"); });
}
