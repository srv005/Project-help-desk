const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");

const User = require("../Models/user");
const Company = require("../Models/company");
//Admin register route
router.get("/adminregister", (req, res) => {
    res.render("adminRegister");
});
// Register Page
router.get("/register", (req, res) => {
    res.render("register");
});
//Login route
router.get("/login", (req, res) => {
    res.render("login");
});
//admin login route
router.get("/admin/login", (req, res) => {
    res.render("adminLogin");
});

// Register Logic
router.post("/register", async (req, res) => {
    const { name, email, password, companyName } = req.body;

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        // 🔥 same company find
        const company = await Company.findOne({ name: companyName });

        if (!company) {
            return res.send("Company does not exist ❌");
        }

        const user = new User({
            name,
            email,
            password: hashedPassword,
            role: "user",
            companyId: company._id
        });

        await user.save();

        res.redirect("/login");

    } catch (err) {
        console.log(err);
        res.send("Error in Register");
    }
});
//login logic
router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.send("User not found ❌");
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.send("Wrong password ❌");
        }

        // ❗ admin login yahan allow nahi
        if (user.role === "admin") {
            return res.send("Please login from admin page ❌");
        }

        req.session.userId = user._id;
        req.session.companyId = user.companyId;
        req.session.role = user.role;

        res.redirect("/dashboard");

    } catch (err) {
        console.log(err);
        res.send("Error in Login");
    }
});

router.post("/admin/login", async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (!user || user.role !== "admin") {
            return res.send("Not an admin ❌");
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.send("Wrong password ❌");
        }

        req.session.userId = user._id;
        req.session.companyId = user.companyId;
        req.session.role = user.role;

        res.redirect("/admin");

    } catch (err) {
        console.log(err);
        res.send("Error in Admin Login");
    }
});
router.post("/adminregister", async (req, res) => {
    const { name, email, password, companyName } = req.body;

    try {
        console.log("👉 FORM DATA:", req.body);   // 🔥 ADD

        const hashedPassword = await bcrypt.hash(password, 10);

        let company = await Company.findOne({ name: companyName });

        console.log("👉 FOUND COMPANY:", company); // 🔥 ADD

        if (!company) {
            company = new Company({ name: companyName });

            console.log("👉 SAVING COMPANY..."); // 🔥 ADD
            await company.save();

            console.log("✅ COMPANY SAVED:", company); // 🔥 ADD
        }

        const admin = new User({
            name,
            email,
            password: hashedPassword,
            role: "admin",
            companyId: company._id
        });

        await admin.save();

        res.send("Admin created successfully ✅");

    } catch (err) {
        console.log("❌ ERROR:", err);   // 🔥 IMPORTANT
        res.send(err.message);
    }
});
module.exports = router;