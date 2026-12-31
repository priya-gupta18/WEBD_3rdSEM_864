const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();

app.get('/', (req, res) => {
    const data = fs.readFileSync(
        path.join(__dirname, 'public/index.html')
    );
    res.send(data);
});

app.get('/about', (req, res) => {
    const data = fs.readFileSync(
        path.join(__dirname, 'public/about.html')
    );
    res.send(data);
});

app.get('/contact', (req, res) => {
    const data = fs.readFileSync(
        path.join(__dirname, 'public/contact.html')
    );
    res.send(data);
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});