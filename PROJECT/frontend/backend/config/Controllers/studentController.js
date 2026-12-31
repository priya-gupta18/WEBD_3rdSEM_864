const Student = require("../models/Student");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

function generateToken(id) {

    return jwt.sign(
        { id },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );

}

// REGISTER

exports.register = async (req, res) => {

    try {

        const { name, email, password, course, age } = req.body;

        if (!name || !email || !password || !course) {
            return res.status(400).json({
                message: "All required fields must be filled"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must contain 6 characters"
            });
        }

        const exists = await Student.findOne({ email });

        if (exists) {
            return res.status(400).json({
                message: "Email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const student = await Student.create({

            name,
            email,
            password: hashedPassword,
            course,
            ...(age ? { age: Number(age) } : {})

        });

        res.status(201).json({

            message: "Registration successful",

            token: generateToken(student._id),

            student: {
                id: student._id,
                name: student.name,
                email: student.email,
                course: student.course,
                age: student.age
            }

        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};

// LOGIN

exports.login = async (req, res) => {

    try {

        const { email, password } = req.body;

        const student = await Student
            .findOne({ email })
            .select("+password");

        if (!student) {

            return res.status(401).json({
                message: "Invalid email or password"
            });

        }

        const match = await bcrypt.compare(
            password,
            student.password
        );

        if (!match) {

            return res.status(401).json({
                message: "Invalid email or password"
            });

        }

        res.json({

            message: "Login successful",

            token: generateToken(student._id),

            student: {
                id: student._id,
                name: student.name,
                email: student.email,
                course: student.course,
                age: student.age
            }

        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};

// GET PROFILE

exports.getProfile = async (req, res) => {

    res.json({
        student: req.student
    });

};

// GET ALL STUDENTS

exports.getStudents = async (req, res) => {

    try {

        const students = await Student.find()
            .select("-password");

        res.json(students);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};

// UPDATE PROFILE

exports.updateProfile = async (req, res) => {

    try {

        const updates = {};

        ["name", "course", "age"].forEach(key => {

            if (req.body[key] !== undefined) {
                updates[key] = req.body[key];
            }

        });

        const student = await Student.findByIdAndUpdate(
            req.student._id,
            { $set: updates },
            { new: true, runValidators: true }
        ).select("-password");

        res.json({
            message: "Profile updated",
            student
        });

    } catch (error) {

        res.status(400).json({
            message: error.message
        });

    }

};

// DELETE ACCOUNT

exports.deleteAccount = async (req, res) => {

    try {

        await Student.findByIdAndDelete(req.student._id);

        res.json({
            message: "Account deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};