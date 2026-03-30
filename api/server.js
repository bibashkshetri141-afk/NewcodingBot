// api/server.js
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
// Increase limit to 10mb to support base64 cover images
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

// Serve the frontend from the project root (one level up from /api)
app.use(express.static(path.join(__dirname, '..')));

// Serve APIDOC
app.use('/apidoc', express.static(path.join(__dirname, 'apidoc')));

// ── Health check ──────────────────────────────────────────────
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});

// ── Get all books ─────────────────────────────────────────────
app.get('/api/books', (req, res) => {
    db.all('SELECT * FROM books ORDER BY created_at DESC', [], (err, rows) => {
        if (err) { return res.status(500).json({ error: err.message }); }
        res.json(rows);
    });
});

// ── Get book by ID ────────────────────────────────────────────
app.get('/api/books/:id', (req, res) => {
    db.get('SELECT * FROM books WHERE id = ?', [req.params.id], (err, row) => {
        if (err)  { return res.status(500).json({ error: err.message }); }
        if (!row) { return res.status(404).json({ error: 'Book not found' }); }
        res.json(row);
    });
});

// ── Create new book ───────────────────────────────────────────
app.post('/api/books', (req, res) => {
    const { title, author, isbn, genre, year, publisher, pages, language, description, available, cover } = req.body;

    if (!title || !author) {
        return res.status(400).json({ error: 'Title and author are required' });
    }

    db.run(
        `INSERT INTO books (title, author, isbn, genre, year, publisher, pages, language, description, available, cover)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [title, author, isbn || null, genre || null, year || null, publisher || null,
         pages || null, language || null, description || null,
         available !== undefined ? (available ? 1 : 0) : 1,
         cover || null],
        function (err) {
            if (err) { return res.status(500).json({ error: err.message }); }
            // Return the full newly created book
            db.get('SELECT * FROM books WHERE id = ?', [this.lastID], (err2, row) => {
                if (err2) { return res.status(500).json({ error: err2.message }); }
                res.status(201).json(row);
            });
        }
    );
});

// ── Update book ───────────────────────────────────────────────
app.put('/api/books/:id', (req, res) => {
    const { title, author, isbn, genre, year, publisher, pages, language, description, available, cover } = req.body;

    // Fetch existing book first so we don't overwrite the cover if none is sent
    db.get('SELECT * FROM books WHERE id = ?', [req.params.id], (err, existing) => {
        if (err)       { return res.status(500).json({ error: err.message }); }
        if (!existing) { return res.status(404).json({ error: 'Book not found' }); }

        const newCover = cover !== undefined ? (cover || null) : existing.cover;

        db.run(
            `UPDATE books
             SET title=?, author=?, isbn=?, genre=?, year=?, publisher=?,
                 pages=?, language=?, description=?, available=?, cover=?
             WHERE id=?`,
            [
                title       || existing.title,
                author      || existing.author,
                isbn        !== undefined ? isbn        : existing.isbn,
                genre       !== undefined ? genre       : existing.genre,
                year        !== undefined ? year        : existing.year,
                publisher   !== undefined ? publisher   : existing.publisher,
                pages       !== undefined ? pages       : existing.pages,
                language    !== undefined ? language    : existing.language,
                description !== undefined ? description : existing.description,
                available   !== undefined ? (available ? 1 : 0) : existing.available,
                newCover,
                req.params.id
            ],
            function (err2) {
                if (err2) { return res.status(500).json({ error: err2.message }); }
                db.get('SELECT * FROM books WHERE id = ?', [req.params.id], (err3, row) => {
                    if (err3) { return res.status(500).json({ error: err3.message }); }
                    res.json(row);
                });
            }
        );
    });
});

// ── Delete book ───────────────────────────────────────────────
app.delete('/api/books/:id', (req, res) => {
    db.run('DELETE FROM books WHERE id = ?', [req.params.id], function (err) {
        if (err)            { return res.status(500).json({ error: err.message }); }
        if (this.changes === 0) { return res.status(404).json({ error: 'Book not found' }); }
        res.json({ message: 'Book deleted successfully' });
    });
});

// ── Search books ──────────────────────────────────────────────
app.get('/api/books/search/:query', (req, res) => {
    const q = `%${req.params.query}%`;
    db.all(
        'SELECT * FROM books WHERE title LIKE ? OR author LIKE ? OR genre LIKE ?',
        [q, q, q],
        (err, rows) => {
            if (err) { return res.status(500).json({ error: err.message }); }
            res.json(rows);
        }
    );
});

// ── API info ──────────────────────────────────────────────────
app.get('/api', (req, res) => {
    res.json({
        name: 'Folio Book Management API',
        version: '1.1.0',
        status: 'running',
        endpoints: {
            getAllBooks:   'GET  /api/books',
            getBook:      'GET  /api/books/:id',
            createBook:   'POST /api/books',
            updateBook:   'PUT  /api/books/:id',
            deleteBook:   'DELETE /api/books/:id',
            searchBooks:  'GET  /api/books/search/:query',
            health:       'GET  /api/health',
        }
    });
});

// ── Error handler ─────────────────────────────────────────────
app.use((err, req, res, next) => {
    console.error('Server error:', err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// ── Start ─────────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`\n🚀  Folio running at http://localhost:${PORT}`);
    console.log(`📚  API:    http://localhost:${PORT}/api/books`);
    console.log(`❤️   Health: http://localhost:${PORT}/api/health\n`);
});