const express = require('express');
const app = express();

app.use(express.json());

let students = [
    { id: 1, name: "Priya", age: 20 },
    { id: 2, name: "Rahul", age: 22 }
];

// GET - Display Students
app.get('/students', (req, res) => {
    res.json(students);
});

// POST - Add Student
app.post('/students', (req, res) => {
    const student = {
        id: Date.now(),
        name: req.body.name,
        age: req.body.age
    };

    students.push(student);
    res.json(student);
});

// PUT - Update Student
app.put('/students/:id', (req, res) => {
    const student = students.find(
        s => s.id == req.params.id
    );

    if (!student)
        return res.status(404).send("Student not found");

    student.name = req.body.name;
    student.age = req.body.age;

    res.json(student);
});

// DELETE - Delete Student
app.delete('/students/:id', (req, res) => {
    const index = students.findIndex(
        s => s.id == req.params.id
    );

    if (index === -1)
        return res.status(404).send("Student not found");

    students.splice(index, 1);

    res.send("Student Deleted Successfully");
});

// Start Server
app.listen(3000, () => {
    console.log("Server running on port 3000");
});