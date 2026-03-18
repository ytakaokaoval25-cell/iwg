import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { readDb, writeDb } from '../db.js';

const router = Router();

// メモ追加
router.post('/', (req, res) => {
  const { bookId, content, type, page, highlight } = req.body;
  if (!bookId || !content) return res.status(400).json({ error: 'bookIdとcontentは必須です' });

  const db = readDb();
  const book = db.books.find(b => b.id === bookId);
  if (!book) return res.status(404).json({ error: '書籍が見つかりません' });

  const note = {
    id: uuidv4(),
    bookId,
    content,
    type: type || 'note',      // note | quote | insight | question
    page: page || null,
    highlight: highlight || '',
    createdAt: new Date().toISOString()
  };
  db.notes.push(note);
  writeDb(db);
  res.status(201).json(note);
});

// メモ一覧（全書籍 or 指定書籍）
router.get('/', (req, res) => {
  const db = readDb();
  const { bookId, type } = req.query;
  let notes = db.notes;
  if (bookId) notes = notes.filter(n => n.bookId === bookId);
  if (type) notes = notes.filter(n => n.type === type);
  res.json(notes);
});

// メモ削除
router.delete('/:id', (req, res) => {
  const db = readDb();
  db.notes = db.notes.filter(n => n.id !== req.params.id);
  writeDb(db);
  res.json({ message: '削除しました' });
});

export default router;
