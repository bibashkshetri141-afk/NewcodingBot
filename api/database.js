// api/database.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Create database directory if it doesn't exist
const dbDir = path.join(__dirname, 'database');
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
    console.log('Created database directory');
}

const dbPath = path.join(dbDir, 'books.db');
console.log('Database path:', dbPath);

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
        process.exit(1);
    }
    console.log('Connected to SQLite database');
});

db.serialize(() => {
    // Create table with cover column
    db.run(`
        CREATE TABLE IF NOT EXISTS books (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            author TEXT NOT NULL,
            isbn TEXT UNIQUE,
            genre TEXT,
            year INTEGER,
            publisher TEXT,
            pages INTEGER,
            language TEXT,
            description TEXT,
            available BOOLEAN DEFAULT 1,
            cover TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) {
            console.error('Error creating table:', err.message);
        } else {
            console.log('Books table ready');
        }
    });

    // Add cover column to existing databases that don't have it yet
    db.run(`ALTER TABLE books ADD COLUMN cover TEXT`, (err) => {
        // Ignore "duplicate column" error — it just means column already exists
        if (err && !err.message.includes('duplicate column')) {
            console.error('Error adding cover column:', err.message);
        }
    });

    // Seed sample books only if table is empty
    db.get('SELECT COUNT(*) as count FROM books', [], (err, row) => {
        if (err) { console.error('Error checking books:', err.message); return; }

        if (row.count === 0) {
            const sampleBooks = [
                ['The Great Gatsby', 'F. Scott Fitzgerald', '9780743273565', 'Classic', 1925, 'Scribner', 180, 'English', 'A story of the mysterious Jay Gatsby and the American Dream.'],
                ['To Kill a Mockingbird', 'Harper Lee', '9780061120084', 'Classic', 1960, 'J.B. Lippincott', 281, 'English', 'A gripping tale of racial injustice in the American South.'],
                ['1984', 'George Orwell', '9780451524935', 'Dystopian', 1949, 'Secker & Warburg', 328, 'English', 'A chilling dystopian novel about totalitarianism and surveillance.'],
                ['Pride and Prejudice', 'Jane Austen', '9780141439518', 'Romance', 1813, 'T. Egerton', 279, 'English', 'A romantic novel of manners set in Regency England.'],
                ['The Hobbit', 'J.R.R. Tolkien', '9780547928227', 'Fantasy', 1937, 'Allen & Unwin', 310, 'English', 'A fantasy adventure and precursor to The Lord of the Rings.'],
                ['Dune', 'Frank Herbert', '9780441013593', 'Sci-Fi', 1965, 'Chilton Books', 412, 'English', 'An epic science fiction saga set on a desert planet.'],
                ['The Catcher in the Rye', 'J.D. Salinger', '9780316769488', 'Classic', 1951, 'Little, Brown', 234, 'English', 'A coming-of-age story about teenage alienation.'],
                ['The Alchemist', 'Paulo Coelho', '9780062502174', 'Fiction', 1988, 'HarperOne', 208, 'English', 'A philosophical novel about following one\'s dreams.'],
                ['Brave New World', 'Aldous Huxley', '9780060850524', 'Dystopian', 1932, 'Chatto & Windus', 311, 'English', 'A dystopian vision of a genetically engineered future.'],
                ['The Lord of the Rings', 'J.R.R. Tolkien', '9780544003415', 'Fantasy', 1954, 'Allen & Unwin', 1178, 'English', 'An epic high fantasy trilogy of good versus evil.'],
                ['Jane Eyre', 'Charlotte Bronte', '9780141441146', 'Classic', 1847, 'Smith, Elder & Co.', 500, 'English', 'A Gothic romance following an orphan\'s journey.'],
                ['Moby-Dick', 'Herman Melville', '9780142437247', 'Adventure', 1851, 'Harper & Brothers', 635, 'English', 'An epic whaling voyage obsessed with revenge.'],
                ['War and Peace', 'Leo Tolstoy', '9781400079988', 'Historical', 1869, 'The Russian Messenger', 1225, 'English', 'An epic historical novel set during the Napoleonic Wars.'],
                ['Crime and Punishment', 'Fyodor Dostoevsky', '9780486415871', 'Psychological', 1866, 'The Russian Messenger', 430, 'English', 'A psychological thriller about guilt and redemption.'],
                ['Frankenstein', 'Mary Shelley', '9780486282114', 'Horror', 1818, 'Lackington Hughes', 280, 'English', 'A Gothic horror novel about ambition and creation.'],
                ['Wuthering Heights', 'Emily Bronte', '9780141439556', 'Gothic', 1847, 'Thomas Cautley', 416, 'English', 'A Gothic tragedy of passion and revenge on the moors.'],
                ['One Hundred Years of Solitude', 'Gabriel Garcia Marquez', '9780060883287', 'Magic Realism', 1967, 'Harper & Row', 417, 'Spanish', 'A multi-generational saga of the Buendía family.'],
                ['Sapiens', 'Yuval Noah Harari', '9780062316097', 'Non-Fiction', 2011, 'Harper', 443, 'English', 'A brief history of humankind from the Stone Age to today.'],
                ['Educated', 'Tara Westover', '9780399590504', 'Biography', 2018, 'Random House', 352, 'English', 'A memoir about escaping a survivalist family to seek education.'],
                ['The Odyssey', 'Homer', '9780140268867', 'Epic', -800, 'Penguin Classics', 541, 'English', 'The ancient Greek epic of Odysseus\'s long journey home.'],
            ];

            const stmt = db.prepare(`
                INSERT INTO books (title, author, isbn, genre, year, publisher, pages, language, description)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `);
            sampleBooks.forEach(book => {
                stmt.run(book, (err) => {
                    if (err) console.error('Error inserting book:', err.message);
                });
            });
            stmt.finalize();
            console.log('Inserted 20 sample books');
        } else {
            console.log(`Database already has ${row.count} books`);
        }
    });
});

db.on('error', (err) => {
    console.error('Database error:', err.message);
});

module.exports = db;