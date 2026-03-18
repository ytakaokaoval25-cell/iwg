import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { readDb, writeDb } from '../db.js';

const router = Router();

// 書籍一覧
router.get('/', (req, res) => {
  const db = readDb();
  res.json(db.books);
});

// 書籍追加
router.post('/', (req, res) => {
  const { title, author, genre, startedAt, finishedAt, rating, summary } = req.body;
  if (!title) return res.status(400).json({ error: 'タイトルは必須です' });

  const db = readDb();
  const book = {
    id: uuidv4(),
    title,
    author: author || '',
    genre: genre || '',
    startedAt: startedAt || null,
    finishedAt: finishedAt || null,
    rating: rating || null,
    summary: summary || '',
    createdAt: new Date().toISOString()
  };
  db.books.push(book);
  writeDb(db);
  res.status(201).json(book);
});

// 書籍詳細（メモ付き）
router.get('/:id', (req, res) => {
  const db = readDb();
  const book = db.books.find(b => b.id === req.params.id);
  if (!book) return res.status(404).json({ error: '書籍が見つかりません' });

  const notes = db.notes.filter(n => n.bookId === req.params.id);
  const reviews = db.reviews.filter(r => r.bookId === req.params.id);
  res.json({ ...book, notes, reviews });
});

// 書籍更新
router.put('/:id', (req, res) => {
  const db = readDb();
  const idx = db.books.findIndex(b => b.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: '書籍が見つかりません' });

  db.books[idx] = { ...db.books[idx], ...req.body, id: req.params.id };
  writeDb(db);
  res.json(db.books[idx]);
});

// 書籍削除
router.delete('/:id', (req, res) => {
  const db = readDb();
  db.books = db.books.filter(b => b.id !== req.params.id);
  db.notes = db.notes.filter(n => n.bookId !== req.params.id);
  db.reviews = db.reviews.filter(r => r.bookId !== req.params.id);
  writeDb(db);
  res.json({ message: '削除しました' });
});

export default router;
