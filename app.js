const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const path = require("path");
require("dotenv").config();

const app = express();

// Models
const User = require("./Models/user");
const Ticket = require("./Models/ticket");

// Routes
const authRoutes = require("./routes/auth");
const ticketRoutes = require("./routes/ticket");
const aiRoutes = require("./routes/ai");

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ✅ Session
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true
}));

// Routes
app.use("/", authRoutes);
app.use("/", ticketRoutes);
app.use("/", aiRoutes);

// View Engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Static
app.use(express.static(path.join(__dirname, "public")));

// MongoDB
mongoose.connect(process.env.MONGO_URL)
.then(() => console.log("MongoDB Connected ✅"))
.catch(err => console.log(err));


// Home
app.get("/", (req, res) => {
    res.render("home");
});

// Dashboard (USER)
app.get("/dashboard", async (req, res) => {
    if (!req.session.userId) {
        return res.send("Please login first ❌");
    }

    const tickets = await Ticket.find({
        userId: req.session.userId
    });

    const user = await User.findById(req.session.userId)
        .populate("companyId");   // 🔥 IMPORTANT

    res.render("dashboard", {
        role: req.session.role,
        tickets,
        user
    });
});

// Admin Dashboard
app.get("/admin", async (req, res) => {
    if (!req.session.userId) {
        return res.send("Login required ❌");
    }

    if (req.session.role !== "admin") {
        return res.send("Access denied ❌");
    }

    try {
        const user = await User.findById(req.session.userId)
            .populate("companyId");

        const search = req.query.search;

        let query = {
            companyId: req.session.companyId
        };

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } }
            ];
        }

        const tickets = await Ticket.find(query)
            .populate("userId");

        res.render("adminDashboard", {
            tickets,
            role: req.session.role,
            user
        });

    } catch (err) {
        console.log(err);
        res.send("Error loading admin panel");
    }
});

// Logout
app.get("/logout", (req, res) => {
    req.session.destroy(() => {
        res.redirect("/login");
    });
});

// Server
app.listen(3000, () => {
    console.log("Server running on port 3000 🔥");
});