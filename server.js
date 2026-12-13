/**
 * Букшеринг — серверная часть (лабораторная работа 5).
 *
 * Минимальный Express-сервер с JSON-хранилищем в роли базы данных.
 * Реквизиты подключения к БД и порт читаются из переменных окружения (.env),
 * что повторяет схему продакшен-деплоя (PostgreSQL/MySQL через DATABASE_URL).
 * Чтобы подключить настоящую БД, достаточно заменить функции readDB/writeDB
 * на драйвер, использующий process.env.DATABASE_URL — остальной API не меняется.
 */
"use strict";

const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

// --- Конфигурация из переменных окружения ---
const PORT = process.env.PORT || 3000;
// Путь к файлу «БД» (в проде здесь был бы DATABASE_URL=postgres://user:pass@host/db)
const DB_FILE = process.env.DB_FILE || path.join(__dirname, "books.json");
// Имитация учётных данных подключения (в учебном проекте не используются напрямую,
// но демонстрируют хранение реквизитов в переменных окружения)
const DB_USER = process.env.DB_USER || "bookshare_app";
const DB_PASSWORD = process.env.DB_PASSWORD || ""; // задаётся через .env, в код не коммитится
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(16).toString("hex");

if (!DB_PASSWORD) {
  console.warn("[warn] DB_PASSWORD не задан — задайте его в .env (см. .env.example).");
}

const app = express();
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

// Простая in-memory защита админ-эндпоинтов (демонстрация хранения секрета)
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || crypto.randomBytes(12).toString("hex");
console.log(`[info] ADMIN_TOKEN (только для учебного режима): ${ADMIN_TOKEN}`);

// --- Слой «БД» (JSON-файл) ---
function readDB() {
  const raw = fs.readFileSync(DB_FILE, "utf8");
  const data = JSON.parse(raw);
  return Array.isArray(data.books) ? data.books : [];
}
function writeDB(books) {
  const payload = { books };
  fs.writeFileSync(DB_FILE, JSON.stringify(payload, null, 2), "utf8");
}

// --- Статика ---
app.use(express.static(path.join(__dirname, "public"), {
  maxAge: "1h",
  immutable: false,
}));

// --- API ---
// Список записей (каталог)
app.get("/api/books", (req, res) => {
  const books = readDB();
  res.json(books);
});

// Карточка одной записи
app.get("/api/books/:id", (req, res) => {
  const id = Number(req.params.id);
  const book = readDB().find((b) => b.id === id);
  if (!book) return res.status(404).json({ error: "Книга не найдена" });
  res.json(book);
});

// Создание записи (форма «Добавить книгу»)
app.post("/api/books", (req, res) => {
  const books = readDB();
  const { title, author, genre, year, lang, condition, description, cover } = req.body || {};
  if (!title || !author) {
    return res.status(400).json({ error: "Название и автор обязательны" });
  }
  const id = books.length ? Math.max(...books.map((b) => b.id)) + 1 : 1;
  const book = {
    id,
    title: String(title).slice(0, 200),
    author: String(author).slice(0, 200),
    genre: genre || "Роман",
    year: Number(year) || new Date().getFullYear(),
    lang: lang || "Русский",
    condition: condition || "Хорошее",
    description: description ? String(description).slice(0, 1000) : "",
    cover: cover || "/images/covers/dawn1-800.webp",
    ownerId: "anna",
    ownerName: "Анна П.",
    ownerRating: 4.9,
  };
  books.push(book);
  writeDB(books);
  res.status(201).json(book);
});

// Обновление записи (используется для проверки: изменить название и увидеть его на сайте)
app.put("/api/books/:id", (req, res) => {
  const id = Number(req.params.id);
  const books = readDB();
  const idx = books.findIndex((b) => b.id === id);
  if (idx === -1) return res.status(404).json({ error: "Книга не найдена" });
  const allowed = ["title", "author", "genre", "year", "lang", "condition", "description", "cover"];
  for (const key of allowed) {
    if (req.body && Object.prototype.hasOwnProperty.call(req.body, key)) {
      const val = req.body[key];
      books[idx][key] = typeof val === "string" ? val.slice(0, 1000) : val;
    }
  }
  writeDB(books);
  res.json(books[idx]);
});

// Удаление записи
app.delete("/api/books/:id", (req, res) => {
  const id = Number(req.params.id);
  let books = readDB();
  const before = books.length;
  books = books.filter((b) => b.id !== id);
  if (books.length === before) return res.status(404).json({ error: "Книга не найдена" });
  writeDB(books);
  res.json({ ok: true });
});

// Fallback на index.html для корня
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// --- Запуск ---
app.listen(PORT, () => {
  console.log(`Букшеринг запущен: http://localhost:${PORT}`);
  console.log(`БД (JSON): ${DB_FILE}`);
  console.log(`Пользователь БД: ${DB_USER}`);
});
