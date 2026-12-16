const express = require('express');
const mongoose = require('mongoose');
const connectDB = require('./db');
const Book = require('./models/Book');
const Issue = require('./models/Issue');

const app = express();
app.use(express.json());

app.use(async (req, res, next) => {
  try { await connectDB(); next(); }
  catch (err) { res.status(503).json({ message: err.message || 'Database connection failed.' }); }
});

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'Library Management API' }));

app.get('/api/books', async (req, res) => {
  try {
    const search = String(req.query.search || '').trim();
    const filter = search ? { $or: ['title','author','isbn','category'].map(k => ({ [k]: { $regex: search, $options: 'i' } })) } : {};
    const books = await Book.find(filter).sort({ createdAt: -1 });
    res.json(books);
  } catch (e) { res.status(500).json({ message: 'Unable to fetch books.' }); }
});

app.post('/api/books', async (req, res) => {
  try {
    const { title, author, isbn, category, totalCopies } = req.body;
    if (![title, author, isbn, category].every(v => typeof v === 'string' && v.trim()) || !Number.isInteger(Number(totalCopies)) || Number(totalCopies) < 1)
      return res.status(400).json({ message: 'Enter valid title, author, ISBN, category and copies (minimum 1).' });
    const book = await Book.create({ title, author, isbn, category, totalCopies: Number(totalCopies), availableCopies: Number(totalCopies) });
    res.status(201).json(book);
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ message: 'This ISBN already exists.' });
    res.status(500).json({ message: 'Unable to add book.' });
  }
});

app.put('/api/books/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid book ID.' });
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found.' });
    const { title, author, isbn, category, totalCopies } = req.body;
    if (![title, author, isbn, category].every(v => typeof v === 'string' && v.trim()) || !Number.isInteger(Number(totalCopies)) || Number(totalCopies) < 1)
      return res.status(400).json({ message: 'Please provide valid book details.' });
    const issued = book.totalCopies - book.availableCopies;
    if (Number(totalCopies) < issued) return res.status(400).json({ message: `At least ${issued} total copies are currently issued.` });
    Object.assign(book, { title, author, isbn, category, totalCopies: Number(totalCopies), availableCopies: Number(totalCopies) - issued });
    await book.save();
    res.json(book);
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ message: 'This ISBN already exists.' });
    res.status(500).json({ message: 'Unable to update book.' });
  }
});

app.delete('/api/books/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid book ID.' });
    const active = await Issue.exists({ book: req.params.id, status: 'Issued' });
    if (active) return res.status(409).json({ message: 'This book has an active issue. Record its return before deleting.' });
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found.' });
    res.json({ message: 'Book deleted successfully.' });
  } catch (e) { res.status(500).json({ message: 'Unable to delete book.' }); }
});

app.post('/api/issues', async (req, res) => {
  try {
    const { bookId, studentName, studentId } = req.body;
    if (!mongoose.isValidObjectId(bookId) || !studentName?.trim() || !studentId?.trim())
      return res.status(400).json({ message: 'Select a valid book and enter student details.' });
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: 'Book not found.' });
    if (book.availableCopies < 1) return res.status(409).json({ message: 'No copies are currently available.' });
    book.availableCopies -= 1;
    await book.save();
    const issue = await Issue.create({ book: book._id, studentName, studentId });
    res.status(201).json(issue);
  } catch (e) { res.status(500).json({ message: 'Unable to issue book.' }); }
});

app.get('/api/issues', async (req, res) => {
  try {
    const issues = await Issue.find().populate('book', 'title author isbn').sort({ createdAt: -1 });
    res.json(issues);
  } catch (e) { res.status(500).json({ message: 'Unable to fetch issue records.' }); }
});

app.put('/api/issues/:id/return', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid issue ID.' });
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue record not found.' });
    if (issue.status === 'Returned') return res.status(409).json({ message: 'This book has already been returned.' });
    const book = await Book.findById(issue.book);
    if (!book) return res.status(404).json({ message: 'Book record not found.' });
    book.availableCopies = Math.min(book.totalCopies, book.availableCopies + 1);
    await book.save();
    issue.status = 'Returned';
    issue.returnDate = new Date();
    await issue.save();
    res.json(issue);
  } catch (e) { res.status(500).json({ message: 'Unable to return book.' }); }
});

app.get('/api/stats', async (req, res) => {
  try {
    const [totalBooks, copies, issuedBooks] = await Promise.all([
      Book.countDocuments(),
      Book.aggregate([{ $group: { _id: null, total: { $sum: '$availableCopies' } } }]),
      Issue.countDocuments({ status: 'Issued' })
    ]);
    res.json({ totalBooks, availableCopies: copies[0]?.total || 0, issuedBooks });
  } catch (e) { res.status(500).json({ message: 'Unable to fetch dashboard statistics.' }); }
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Unexpected server error.' });
});

module.exports = app;
