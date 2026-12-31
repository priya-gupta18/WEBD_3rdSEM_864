const fs = require('fs');

// CREATE FILE
fs.writeFileSync('student.txt', 'Hello Student');

// READ FILE
let data = fs.readFileSync('student.txt', 'utf8');
console.log("File Data:", data);

// UPDATE FILE
fs.appendFileSync('student.txt', '\nWelcome to Node.js');

// READ UPDATED FILE
data = fs.readFileSync('student.txt', 'utf8');
console.log("Updated Data:", data);

// DELETE FILE
fs.unlinkSync('student.txt');

console.log("File Deleted Successfully");