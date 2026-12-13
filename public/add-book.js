/** Форма «Добавить книгу»: POST /api/books (запись в БД через серверную часть). */
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("addBookForm");
  const result = document.getElementById("formResult");
  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = {
      title: form.title.value.trim(),
      author: form.author.value.trim(),
      genre: form.genre.value,
      year: Number(form.year.value) || new Date().getFullYear(),
      lang: form.lang.value,
      condition: form.condition.value,
      description: form.description.value.trim(),
    };
    result.style.display = "block";
    result.textContent = "Отправка…";
    try {
      const res = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const book = await res.json();
      result.textContent = `Сохранено в БД: «${book.title}» (id ${book.id}). `;
      const link = document.createElement("a");
      link.href = `./book-details.html?id=${book.id}`;
      link.textContent = "Открыть карточку →";
      link.className = "btn";
      result.appendChild(link);
      form.reset();
    } catch (err) {
      result.textContent = "Ошибка сохранения. Запустите сервер (npm start).";
      console.error(err);
    }
  });
});
