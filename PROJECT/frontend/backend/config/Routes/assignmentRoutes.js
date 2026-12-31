const express = require("express");
const jwt = require("jsonwebtoken");

const Assignment = require("../models/Assignment");
const Student = require("../models/Student");

const router = express.Router();

// Authentication

async function protect(req, res, next) {

    try {

        const header = req.headers.authorization || "";

        const token = header.startsWith("Bearer ")
            ? header.slice(7)
            : null;

        if (!token) {
            return res.status(401).json({
                message: "Login required"
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const student = await Student.findById(decoded.id);

        if (!student) {
            return res.status(401).json({
                message: "Student not found"
            });
        }

        req.student = student;

        next();

    } catch (error) {

        res.status(401).json({
            message: "Invalid token"
        });

    }

}

router.use(protect);

// GET ALL ASSIGNMENTS

router.get("/", async (req, res) => {

    try {

        const assignments = await Assignment.find({
            createdBy: req.student._id
        }).sort({ dueDate: 1 });

        res.json(assignments);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});

// ADD ASSIGNMENT

router.post("/", async (req, res) => {

    try {

        const { title, subject, description, dueDate } = req.body;

        if (!title || !subject || !dueDate) {

            return res.status(400).json({
                message: "Please fill required fields"
            });

        }

        const assignment = await Assignment.create({

            title,
            subject,
            description,
            dueDate,
            createdBy: req.student._id

        });

        res.status(201).json(assignment);

    } catch (error) {

        res.status(400).json({
            message: error.message
        });

    }

});

// UPDATE ASSIGNMENT

router.put("/:id", async (req, res) => {

    try {

        const assignment = await Assignment.findOneAndUpdate(

            {
                _id: req.params.id,
                createdBy: req.student._id
            },

            { $set: req.body },

            {
                new: true,
                runValidators: true
            }

        );

        if (!assignment) {

            return res.status(404).json({
                message: "Assignment not found"
            });

        }

        res.json(assignment);

    } catch (error) {

        res.status(400).json({
            message: error.message
        });

    }

});

// DELETE ASSIGNMENT

router.delete("/:id", async (req, res) => {

    try {

        const assignment = await Assignment.findOneAndDelete({

            _id: req.params.id,
            createdBy: req.student._id

        });

        if (!assignment) {

            return res.status(404).json({
                message: "Assignment not found"
            });

        }

        res.json({
            message: "Assignment deleted successfully"
        });

    } catch (error) {

        res.status(400).json({
            message: error.message
        });

    }

});

module.exports = router;