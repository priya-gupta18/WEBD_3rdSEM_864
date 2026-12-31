const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true
    },

    subject: {
        type: String,
        required: true
    },

    description: {
        type: String
    },

    dueDate: {
        type: Date,
        required: true
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true
    }

}, { timestamps: true });

module.exports = mongoose.model("Assignment", assignmentSchema);