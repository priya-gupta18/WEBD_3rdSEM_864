const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");

const connectDB = require("./config/db");

dotenv.config();

const app = express();

// Middleware

app.use(cors());

app.use(express.json());

// Database

connectDB();

// API routes

app.use(
    "/api/students",
    require("./routes/studentRoutes")
);

app.use(
    "/api/assignments",
    require("./routes/assignmentRoutes")
);

// Frontend static files

app.use(
    express.static(
        path.join(__dirname, "../frontend")
    )
);

// Home route

app.get("/", (req, res) => {

    res.sendFile(
        path.join(__dirname, "../frontend/index.html")
    );

});

// Server

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {

    console.log("Server running on port " + PORT);

    console.log(
        `http://localhost:${PORT}`
    );

});