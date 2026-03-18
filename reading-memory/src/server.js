import express from 'express';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import booksRouter from './routes/books.js';
import notesRouter from './routes/notes.js';
import reviewsRouter from './routes/reviews.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(join(__dirname, '../public')));

app.use('/api/books', booksRouter);
app.use('/api/notes', notesRouter);
app.use('/api/reviews', reviewsRouter);

app.listen(PORT, () => {
  console.log(`読書メモリアプリが起動しました: http://localhost:${PORT}`);
});
