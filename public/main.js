/**
 * Общий скрипт для всех страниц Букшеринг:
 *  - избранное в localStorage;
 *  - анимация счётчика обменов;
 *  - слайдер на главной.
 */
"use strict";

const FAVORITES_KEY = "booksharing-favorites";

function getFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch (e) {
    return [];
  }
}
function setFavorites(ids) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
}
function updateFavoritesBadge() {
  const badge = document.querySelector("[data-favorites-count]");
  if (badge) badge.textContent = String(getFavorites().length);
}
// Экспортируем в window, чтобы library.js/book-details.js могли навесить обработчики
// на динамически созданные кнопки после рендера карточек из API.
window.bindFavoriteButtons = function (scope = document) {
  const favs = new Set(getFavorites());
  scope.querySelectorAll("[data-favorite-id]").forEach((button) => {
    if (button.dataset.favoriteBound === "1") return;
    button.dataset.favoriteBound = "1";
    const id = button.dataset.favoriteId;
    button.classList.toggle("active", favs.has(id));
    button.addEventListener("click", () => {
      const next = new Set(getFavorites());
      if (next.has(id)) next.delete(id);
      else next.add(id);
      setFavorites([...next]);
      button.classList.toggle("active", next.has(id));
      updateFavoritesBadge();
    });
  });
};

function initCounterAnimation() {
  const counter = document.querySelector("[data-counter-target]");
  if (!counter) return;
  const target = Number(counter.dataset.counterTarget);
  if (!target) return;
  let started = false;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting || started) return;
        started = true;
        const startTime = performance.now();
        const duration = 1400;
        const tick = (now) => {
          const progress = Math.min((now - startTime) / duration, 1);
          counter.textContent = `${Math.floor(target * progress).toLocaleString("ru-RU")} книг обменяно`;
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        observer.disconnect();
      });
    },
    { threshold: 0.3 }
  );
  observer.observe(counter);
}

function initSlider() {
  const slider = document.querySelector("[data-slider]");
  if (!slider) return;
  const prev = document.querySelector("[data-slider-prev]");
  const next = document.querySelector("[data-slider-next]");
  if (!prev || !next) return;
  prev.addEventListener("click", () => slider.scrollBy({ left: -280, behavior: "smooth" }));
  next.addEventListener("click", () => slider.scrollBy({ left: 280, behavior: "smooth" }));
}

document.addEventListener("DOMContentLoaded", () => {
  updateFavoritesBadge();
  window.bindFavoriteButtons();
  initCounterAnimation();
  initSlider();
});
