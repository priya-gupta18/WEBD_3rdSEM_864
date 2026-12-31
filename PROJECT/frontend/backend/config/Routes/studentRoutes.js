const express = require("express");
const jwt = require("jsonwebtoken");

const Student = require("../models/Student");

const controller = require("../controllers/studentController");

const router = express.Router();

// Authentication middleware

async function protect(req, res, next) {

    try {

        const header = req.headers.authorization || "";

        const token = header.startsWith("Bearer ")
            ? header.slice(7)
            : null;

        if (!token) {
            return res.status(401).json({
                message: "Please login first"
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const student = await Student.findById(decoded.id)
            .select("-password");

        if (!student) {
            return res.status(401).json({
                message: "Student not found"
            });
        }

        req.student = student;

        next();

    } catch (error) {

        res.status(401).json({
            message: "Invalid or expired token"
        });

    }

}

// Routes

router.post("/register", controller.register);

router.post("/login", controller.login);

router.get("/me", protect, controller.getProfile);

router.get("/", protect, controller.getStudents);

router.put("/me", protect, controller.updateProfile);

router.delete("/me", protect, controller.deleteAccount);

module.exports = router;