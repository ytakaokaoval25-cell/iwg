import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { readDb, writeDb } from '../db.js';

const router = Router();

// スペースド・リピティション間隔（日数）
const INTERVALS = [1, 3, 7, 14, 30, 90];

// 復習一覧（今日復習すべきもの）
router.get('/due', (req, res) => {
  const db = readDb();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dueReviews = [];
  for (const book of db.books) {
    const bookReviews = db.reviews.filter(r => r.bookId === book.id);
    const lastReview = bookReviews.sort((a, b) => new Date(b.reviewedAt) - new Date(a.reviewedAt))[0];

    let nextReviewDate;
    if (!lastReview) {
      // 読了日から1日後
      nextReviewDate = book.finishedAt
        ? new Date(new Date(book.finishedAt).getTime() + 86400000)
        : null;
    } else {
      const intervalDays = INTERVALS[Math.min(lastReview.intervalIndex, INTERVALS.length - 1)];
      nextReviewDate = new Date(new Date(lastReview.reviewedAt).getTime() + intervalDays * 86400000);
    }

    if (nextReviewDate && nextReviewDate <= today) {
      const notes = db.notes.filter(n => n.bookId === book.id);
      dueReviews.push({
        book,
        notes,
        nextReviewDate: nextReviewDate.toISOString(),
        reviewCount: bookReviews.length
      });
    }
  }
  res.json(dueReviews);
});

// 復習完了を記録
router.post('/', (req, res) => {
  const { bookId, quality } = req.body;
  // quality: 0=忘れた, 1=うろ覚え, 2=覚えていた, 3=完璧
  if (!bookId) return res.status(400).json({ error: 'bookIdは必須です' });

  const db = readDb();
  const book = db.books.find(b => b.id === bookId);
  if (!book) return res.status(404).json({ error: '書籍が見つかりません' });

  const bookReviews = db.reviews.filter(r => r.bookId === bookId);
  const lastReview = bookReviews.sort((a, b) => new Date(b.reviewedAt) - new Date(a.reviewedAt))[0];

  let intervalIndex = 0;
  if (lastReview) {
    if (quality >= 2) {
      intervalIndex = Math.min((lastReview.intervalIndex || 0) + 1, INTERVALS.length - 1);
    } else {
      intervalIndex = Math.max((lastReview.intervalIndex || 0) - 1, 0);
    }
  }

  const review = {
    id: uuidv4(),
    bookId,
    quality: quality ?? 2,
    intervalIndex,
    nextIntervalDays: INTERVALS[Math.min(intervalIndex + 1, INTERVALS.length - 1)],
    reviewedAt: new Date().toISOString()
  };
  db.reviews.push(review);
  writeDb(db);
  res.status(201).json(review);
});

// 書籍の復習履歴
router.get('/history/:bookId', (req, res) => {
  const db = readDb();
  const reviews = db.reviews
    .filter(r => r.bookId === req.params.bookId)
    .sort((a, b) => new Date(b.reviewedAt) - new Date(a.reviewedAt));
  res.json(reviews);
});

export default router;
