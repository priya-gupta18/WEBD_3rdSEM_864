const mongoose = require("mongoose");

// Student Schema
const studentSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            select: false
        },

        course: {
            type: String,
            required: true
        },

        age: {
            type: Number,
            min: 1
        }
    },
    {
        timestamps: true
    }
);

// Create Student Model
const Student = mongoose.model("Student", studentSchema);

module.exports = Student;