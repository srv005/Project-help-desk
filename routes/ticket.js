const express = require("express");
const router = express.Router();
const Ticket = require("../Models/ticket");
const axios = require("axios");



router.get("/create-ticket", (req, res) => {
    if (!req.session.userId) {
        return res.send("Login required ❌");
    }

    res.render("createTicket", {
        role: req.session.role
    });
});



router.post("/create-ticket", async (req, res) => {
    if (!req.session.userId) {
        return res.send("Login required ❌");
    }

    const { description } = req.body;

    try {
        const response = await axios.post(
            "https://router.huggingface.co/hf-inference/models/facebook/bart-large-mnli",
            {
                inputs: description,
                parameters: {
                    candidate_labels: [
                        "hardware issue",
                        "software issue",
                        "login problem",
                        "network issue"
                    ]
                }
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.HF_API_KEY}`
                }
            }
        );

        const aiResult = response.data[0];
        const category = aiResult.label;

        let priority = "Low";
        if (category === "hardware issue") priority = "High";
        if (category === "login problem") priority = "Medium";

        const newTicket = new Ticket({
            title: description.slice(0, 20),
            description,
            category,
            priority,
            userId: req.session.userId,
            companyId: req.session.companyId
        });

        await newTicket.save();

        req.session.message = `Ticket Created 🚀 (${category})`;
        res.redirect("/tickets");

    } catch (err) {
        console.log(err.response?.data || err.message);
        res.send("Error creating ticket");
    }
});



router.get("/tickets", async (req, res) => {
    if (!req.session.userId) {
        return res.send("Login required ❌");
    }

    let tickets;

    if (req.session.role === "admin") {
        tickets = await Ticket.find({
            companyId: req.session.companyId
        }).populate("companyId userId");
    } else {
        tickets = await Ticket.find({
            userId: req.session.userId
        });
    }

    const message = req.session.message;
    req.session.message = null;

    res.render("tickets", { 
        tickets,
        role: req.session.role,
        message
    });
});



router.get("/ticket/:id", async (req, res) => {
    if (!req.session.userId) {
        return res.send("Login required ❌");
    }

    const ticket = await Ticket.findById(req.params.id);

    res.render("ticketDetail", {
        ticket,
        role: req.session.role
    });
});



router.post("/ticket/:id/reply", async (req, res) => {
    if (!req.session.userId) {
        return res.send("Login required ❌");
    }

    const { message } = req.body;

    try {
        await Ticket.findByIdAndUpdate(req.params.id, {
            $push: {
                replies: {
                    message,
                    sender: "user"
                }
            }
        });

        res.redirect("/ticket/" + req.params.id);

    } catch (err) {
        console.log(err);
        res.send("Reply error");
    }
});



router.post("/ticket/:id/admin-reply", async (req, res) => {
    if (!req.session.userId || req.session.role !== "admin") {
        return res.send("Admin only ❌");
    }

    const { message } = req.body;

    try {
        await Ticket.findByIdAndUpdate(req.params.id, {
            $push: {
                replies: {
                    message,
                    sender: "admin"
                }
            }
        });

        res.redirect("/ticket/" + req.params.id);

    } catch (err) {
        console.log(err);
        res.send("Reply error");
    }
});



router.post("/ticket/:id/status", async (req, res) => {
    if (!req.session.userId) {
        return res.send("Login required ❌");
    }

    if (req.session.role !== "admin") {
        return res.send("Only admin can update status ❌");
    }

    const { status } = req.body;

    try {
        await Ticket.findByIdAndUpdate(req.params.id, {
            status: status
        });

        res.redirect("/admin");

    } catch (err) {
        console.log(err);
        res.send("Error updating status");
    }
});

router.post("/ticket/:id/delete", async (req, res) => {

    // 🔒 login check
    if (!req.session.userId) {
        return res.send("Login required ❌");
    }

    // 🔒 admin only
    if (req.session.role !== "admin") {
        return res.send("Only admin can delete ❌");
    }

    try {
        const ticket = await Ticket.findById(req.params.id);

        // ❌ sirf resolved delete hoga
        if (ticket.status !== "Resolved") {
            return res.send("Only resolved tickets can be deleted ❌");
        }

        await Ticket.findByIdAndDelete(req.params.id);

        res.redirect("/admin");

    } catch (err) {
        console.log(err);
        res.send("Delete failed ❌");
    }
});

module.exports = router;