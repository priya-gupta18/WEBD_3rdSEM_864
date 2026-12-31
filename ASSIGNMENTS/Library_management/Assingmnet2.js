const express = require('express');
const app = express();

app.use(express.json());
app.use(express.static('public'));

let books = [
    {
        id: 1,
        title: "The Alchemist",
        author: "Paulo Coelho",
        category: "Fiction"
    },
    {
        id: 2,
        title: "Wings of Fire",
        author: "A.P.J Abdul Kalam",
        category: "Biography"
    }
];

// GET - Display all books
app.get('/books', (req, res) => {
    res.json(books);
});

// POST - Add new book
app.post('/books', (req, res) => {
    const { title, author, category } = req.body;

    if (!title || !author || !category) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    const book = {
        id: books.length
            ? Math.max(...books.map(b => b.id)) + 1
            : 1,
        title,
        author,
        category
    };

    books.push(book);

    res.status(201).json({
        message: "Book added successfully",
        book
    });
});

// PUT - Update book
app.put('/books/:id', (req, res) => {
    const book = books.find(
        b => b.id === Number(req.params.id)
    );

    if (!book) {
        return res.status(404).json({
            message: "Book not found"
        });
    }

    const { title, author, category } = req.body;

    if (!title || !author || !category) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    book.title = title;
    book.author = author;
    book.category = category;

    res.json({
        message: "Book updated successfully",
        book
    });
});

// DELETE - Delete book
app.delete('/books/:id', (req, res) => {
    const index = books.findIndex(
        b => b.id === Number(req.params.id)
    );

    if (index === -1) {
        return res.status(404).json({
            message: "Book not found"
        });
    }

    books.splice(index, 1);

    res.json({
        message: "Book deleted successfully"
    });
});

// Start server
app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});