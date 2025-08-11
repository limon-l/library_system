CREATE DATABASE IF NOT EXISTS library_system;
USE library_system;


CREATE TABLE authors (
    author_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    country VARCHAR(50) NOT NULL
);


CREATE TABLE books (
    book_id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    author_id INT NOT NULL,
    available_copies INT DEFAULT 5,
    FOREIGN KEY (author_id) REFERENCES authors(author_id)
);


CREATE TABLE members (
    member_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(15) UNIQUE NOT NULL,
    join_date DATE DEFAULT (CURRENT_DATE)
);


CREATE TABLE borrowings (
    borrow_id INT PRIMARY KEY AUTO_INCREMENT,
    member_id INT NOT NULL,
    book_id INT NOT NULL,
    borrow_date DATE DEFAULT (CURRENT_DATE),
    return_date DATE,
    FOREIGN KEY (member_id) REFERENCES members(member_id),
    FOREIGN KEY (book_id) REFERENCES books(book_id)
);


CREATE TABLE fines (
    fine_id INT PRIMARY KEY AUTO_INCREMENT,
    borrow_id INT NOT NULL,
    amount DECIMAL(6,2) NOT NULL,
    paid_status BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (borrow_id) REFERENCES borrowings(borrow_id)
);

-- Insert sample data
INSERT INTO authors (name, country) VALUES 
('J.K. Rowling', 'UK'),
('Stephen King', 'USA'),
('Haruki Murakami', 'Japan');

INSERT INTO books (title, author_id) VALUES 
('Harry Potter', 1),
('The Shining', 2),
('Norwegian Wood', 3),
('IT', 2);

INSERT INTO members (name, phone) VALUES 
('John Doe', '1234567890'),
('Jane Smith', '0987654321'),
('Bob Johnson', '5555555555');

-- -- Create indexes for better performance
CREATE INDEX idx_book_author ON books(author_id);
CREATE INDEX idx_borrow_member ON borrowings(member_id);
CREATE INDEX idx_borrow_book ON borrowings(book_id);
CREATE INDEX idx_fine_borrow ON fines(borrow_id);