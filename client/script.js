const API_URL = 'http://localhost:3000/api';

// Load books on page load
document.addEventListener('DOMContentLoaded', () => {
    loadBooks();
    setupEventListeners();
});

function setupEventListeners() {
    // Search functionality
    document.getElementById('searchBtn').addEventListener('click', searchBooks);
    document.getElementById('clearSearch').addEventListener('click', clearSearch);
    
    // Add book form
    document.getElementById('addBookForm').addEventListener('submit', addBook);
    
    // Edit form
    document.getElementById('editBookForm').addEventListener('submit', updateBook);
    
    // Modal close
    document.querySelector('.close').addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target === document.getElementById('editModal')) {
            closeModal();
        }
    });
    
    // Enter key in search
    document.getElementById('searchInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchBooks();
    });
}

async function loadBooks() {
    const grid = document.getElementById('booksGrid');
    grid.innerHTML = '<div class="loading">Loading books...</div>';
    
    try {
        const response = await fetch(`${API_URL}/books`);
        if (!response.ok) throw new Error('Failed to fetch books');
        
        const books = await response.json();
        displayBooks(books);
    } catch (error) {
        grid.innerHTML = `<div class="error">Error loading books: ${error.message}</div>`;
    }
}

function displayBooks(books) {
    const grid = document.getElementById('booksGrid');
    
    if (books.length === 0) {
        grid.innerHTML = '<div class="error">No books found</div>';
        return;
    }
    
    grid.innerHTML = books.map(book => `
        <div class="book-card">
            <div class="book-title">${escapeHtml(book.title)}</div>
            <div class="book-author">by ${escapeHtml(book.author)}</div>
            <div class="book-details">
                <p><strong>ISBN:</strong> ${book.isbn || 'N/A'}</p>
                <p><strong>Genre:</strong> ${book.genre || 'N/A'}</p>
                <p><strong>Year:</strong> ${book.year || 'N/A'}</p>
                <p><strong>Publisher:</strong> ${book.publisher || 'N/A'}</p>
                <p><strong>Pages:</strong> ${book.pages || 'N/A'}</p>
                <p><strong>Language:</strong> ${book.language || 'N/A'}</p>
                <p><strong>Description:</strong> ${book.description || 'No description'}</p>
                <p>
                    <span class="available-badge ${book.available ? 'available' : 'unavailable'}">
                        ${book.available ? '✓ Available' : '✗ Unavailable'}
                    </span>
                </p>
            </div>
            <div class="book-actions">
                <button class="edit-btn" onclick="editBook(${book.id})">Edit</button>
                <button class="delete-btn" onclick="deleteBook(${book.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

async function searchBooks() {
    const query = document.getElementById('searchInput').value.trim();
    
    if (!query) {
        loadBooks();
        return;
    }
    
    const grid = document.getElementById('booksGrid');
    grid.innerHTML = '<div class="loading">Searching...</div>';
    
    try {
        const response = await fetch(`${API_URL}/books/search/${encodeURIComponent(query)}`);
        if (!response.ok) throw new Error('Search failed');
        
        const books = await response.json();
        displayBooks(books);
    } catch (error) {
        grid.innerHTML = `<div class="error">Error searching: ${error.message}</div>`;
    }
}

function clearSearch() {
    document.getElementById('searchInput').value = '';
    loadBooks();
}

async function addBook(e) {
    e.preventDefault();
    
    const bookData = {
        title: document.getElementById('title').value,
        author: document.getElementById('author').value,
        isbn: document.getElementById('isbn').value || null,
        genre: document.getElementById('genre').value || null,
        year: document.getElementById('year').value || null,
        publisher: document.getElementById('publisher').value || null,
        pages: document.getElementById('pages').value || null,
        language: document.getElementById('language').value || null,
        description: document.getElementById('description').value || null
    };
    
    try {
        const response = await fetch(`${API_URL}/books`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(bookData)
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to add book');
        }
        
        // Clear form
        document.getElementById('addBookForm').reset();
        
        // Reload books
        loadBooks();
        
        alert('Book added successfully!');
    } catch (error) {
        alert(`Error: ${error.message}`);
    }
}

async function editBook(id) {
    try {
        const response = await fetch(`${API_URL}/books/${id}`);
        if (!response.ok) throw new Error('Failed to fetch book');
        
        const book = await response.json();
        
        // Populate modal form
        document.getElementById('editId').value = book.id;
        document.getElementById('editTitle').value = book.title;
        document.getElementById('editAuthor').value = book.author;
        document.getElementById('editIsbn').value = book.isbn || '';
        document.getElementById('editGenre').value = book.genre || '';
        document.getElementById('editYear').value = book.year || '';
        document.getElementById('editPublisher').value = book.publisher || '';
        document.getElementById('editPages').value = book.pages || '';
        document.getElementById('editLanguage').value = book.language || '';
        document.getElementById('editDescription').value = book.description || '';
        document.getElementById('editAvailable').checked = book.available == 1;
        
        // Show modal
        document.getElementById('editModal').style.display = 'block';
    } catch (error) {
        alert(`Error: ${error.message}`);
    }
}

async function updateBook(e) {
    e.preventDefault();
    
    const id = document.getElementById('editId').value;
    const bookData = {
        title: document.getElementById('editTitle').value,
        author: document.getElementById('editAuthor').value,
        isbn: document.getElementById('editIsbn').value || null,
        genre: document.getElementById('editGenre').value || null,
        year: document.getElementById('editYear').value || null,
        publisher: document.getElementById('editPublisher').value || null,
        pages: document.getElementById('editPages').value || null,
        language: document.getElementById('editLanguage').value || null,
        description: document.getElementById('editDescription').value || null,
        available: document.getElementById('editAvailable').checked ? 1 : 0
    };
    
    try {
        const response = await fetch(`${API_URL}/books/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(bookData)
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to update book');
        }
        
        // Close modal and reload
        closeModal();
        loadBooks();
        alert('Book updated successfully!');
    } catch (error) {
        alert(`Error: ${error.message}`);
    }
}

async function deleteBook(id) {
    if (!confirm('Are you sure you want to delete this book?')) return;
    
    try {
        const response = await fetch(`${API_URL}/books/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to delete book');
        }
        
        loadBooks();
        alert('Book deleted successfully!');
    } catch (error) {
        alert(`Error: ${error.message}`);
    }
}

function closeModal() {
    document.getElementById('editModal').style.display = 'none';
}