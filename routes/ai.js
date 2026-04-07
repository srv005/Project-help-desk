const express = require("express");
const router = express.Router();

router.post("/ai/process", (req, res) => {
    console.log("AI HIT 🔥", req.body);

    const { message } = req.body;

    if (!message) {
        return res.json({
            category: "unknown",
            priority: "Low",
            reply: "No message provided."
        });
    }

    const msg = message.toLowerCase();

    let category = "software issue";
    let priority = "Low";
    let reply = "Try restarting your system.";

    
    if (msg.includes("heat") || msg.includes("overheat")) {
        category = "hardware issue";
        priority = "High";
        reply = "Your laptop may be overheating. Clean the fan, avoid heavy usage, and keep it on a flat surface.";
    }

    else if (msg.includes("login") || msg.includes("password")) {
        category = "login problem";
        priority = "Medium";
        reply = "Try resetting your password and clear browser cache.";
    }

    else if (msg.includes("network") || msg.includes("internet")) {
        category = "network issue";
        priority = "Medium";
        reply = "Check your router connection and restart it.";
    }

    else if (msg.includes("slow") || msg.includes("lag")) {
        category = "software issue";
        priority = "Low";
        reply = "Close unnecessary apps and restart your system.";
    }

    res.json({
        category,
        priority,
        reply
    });
});

module.exports = router;