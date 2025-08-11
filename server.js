const express = require('express');
const cors = require('cors');
const db = require('./db_config');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Get all books with author info
app.get('/api/books', (req, res) => {
    const query = `
        SELECT b.*, a.name as author_name 
        FROM books b 
        JOIN authors a ON b.author_id = a.author_id
    `;
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Get all members
app.get('/api/members', (req, res) => {
    db.query('SELECT * FROM members', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Borrow a book
app.post('/api/borrow', (req, res) => {
    const { member_id, book_id } = req.body;
    
    // Check if book is available
    db.query('SELECT available_copies FROM books WHERE book_id = ?', [book_id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        
        if (results[0].available_copies <= 0) {
            return res.status(400).json({ error: 'Book not available' });
        }
        
        // Create borrowing record
        db.query('INSERT INTO borrowings (member_id, book_id) VALUES (?, ?)', 
            [member_id, book_id], (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            
            // Update available copies
            db.query('UPDATE books SET available_copies = available_copies - 1 WHERE book_id = ?', 
                [book_id], (err) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ message: 'Book borrowed successfully', borrow_id: result.insertId });
            });
        });
    });
});

// Return a book
app.post('/api/return', (req, res) => {
    const { borrow_id } = req.body;
    const return_date = new Date().toISOString().split('T')[0];
    
    // Update return date
    db.query('UPDATE borrowings SET return_date = ? WHERE borrow_id = ?', 
        [return_date, borrow_id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        
        // Get book_id to update available copies
        db.query('SELECT book_id FROM borrowings WHERE borrow_id = ?', [borrow_id], (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            
            const book_id = results[0].book_id;
            db.query('UPDATE books SET available_copies = available_copies + 1 WHERE book_id = ?', 
                [book_id], (err) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ message: 'Book returned successfully' });
            });
        });
    });
});

// Get borrowing history
app.get('/api/borrowings', (req, res) => {
    const query = `
        SELECT b.*, m.name as member_name, bk.title as book_title
        FROM borrowings b
        JOIN members m ON b.member_id = m.member_id
        JOIN books bk ON b.book_id = bk.book_id
        ORDER BY b.borrow_date DESC
    `;
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});
// Add new member
app.post('/api/members', (req, res) => {
    const { name, phone } = req.body;
    
    // Validate input
    if (!name || !phone) {
        return res.status(400).json({ error: 'Name and phone are required' });
    }

    // Validate phone number format (optional but recommended)
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(phone)) {
        return res.status(400).json({ error: 'Invalid phone number format' });
    }
    
    // Insert member
    const query = 'INSERT INTO members (name, phone) VALUES (?, ?)';
    db.query(query, [name, phone], (err, result) => {
        if (err) {
            // Handle duplicate phone number
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ 
                    error: 'Phone number is already registered' 
                });
            }
            
            // Log other potential errors
            console.error('Database error:', err);
            return res.status(500).json({ 
                error: 'An unexpected error occurred',
                details: err.message 
            });
        }
        
        // Successful insertion
        res.status(201).json({ 
            message: 'Member added successfully', 
            member_id: result.insertId 
        });
    });
});