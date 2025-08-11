// Load data when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadMembers();
    loadBooks();
    loadBorrowings();
});

// Load members into dropdown
async function loadMembers() {
    const response = await fetch('/api/members');
    const members = await response.json();
    const select = document.getElementById('member');
    members.forEach(member => {
        select.innerHTML += `<option value="${member.member_id}">${member.name}</option>`;
    });
}

// Load books
async function loadBooks() {
    const response = await fetch('/api/books');
    const books = await response.json();
    
    // Update dropdown
    const select = document.getElementById('book');
    select.innerHTML = '<option value="">Select Book</option>';
    books.forEach(book => {
        if (book.available_copies > 0) {
            select.innerHTML += `<option value="${book.book_id}">${book.title} (${book.available_copies} available)</option>`;
        }
    });
    
    // Update table
    const tbody = document.querySelector('#booksTable tbody');
    tbody.innerHTML = books.map(book => `
        <tr>
            <td>${book.title}</td>
            <td>${book.author_name}</td>
            <td>${book.available_copies}</td>
        </tr>
    `).join('');
}

// Load borrowings
async function loadBorrowings() {
    const response = await fetch('/api/borrowings');
    const borrowings = await response.json();
    
    const tbody = document.querySelector('#borrowingsTable tbody');
    tbody.innerHTML = borrowings.map(b => `
        <tr>
            <td>${b.member_name}</td>
            <td>${b.book_title}</td>
            <td>${new Date(b.borrow_date).toLocaleDateString()}</td>
            <td>${b.return_date ? new Date(b.return_date).toLocaleDateString() : 'Not returned'}</td>
            <td>
                ${!b.return_date ? 
                    `<button class="return-btn" onclick="returnBook(${b.borrow_id})">Return</button>` 
                    : 'Returned'}
            </td>
        </tr>
    `).join('');
}

// Borrow book
document.getElementById('borrowForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const data = {
        member_id: document.getElementById('member').value,
        book_id: document.getElementById('book').value
    };
    
    const response = await fetch('/api/borrow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    
    const result = await response.json();
    if (response.ok) {
        alert('Book borrowed successfully!');
        location.reload();
    } else {
        alert('Error: ' + result.error);
    }
});

// Return book
async function returnBook(borrow_id) {
    if (!confirm('Are you sure you want to return this book?')) return;
    
    const response = await fetch('/api/return', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ borrow_id })
    });
    
    const result = await response.json();
    if (response.ok) {
        alert('Book returned successfully!');
        location.reload();
    } else {
        alert('Error: ' + result.error);
    }
}
// Load members into dropdown
async function loadMembers() {
    try {
        const response = await fetch('/api/members');
        const members = await response.json();
        const select = document.getElementById('member');
        
        // Clear existing options except the first one
        while (select.options.length > 1) {
            select.remove(1);
        }
        
        // Add new members
        members.forEach(member => {
            const option = document.createElement('option');
            option.value = member.member_id;
            option.textContent = `${member.name} (${member.phone})`;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading members:', error);
        alert('Failed to load members. Please refresh the page.');
    }
}