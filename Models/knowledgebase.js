const mongoose = require("mongoose");

const kbSchema = new mongoose.Schema({
    question: {
        type: String,
        required: true
    },
    answer: {
        type: String,
        required: true
    },
    category: {
        type: String
    },
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Company"
    }
});

module.exports = mongoose.model("KnowledgeBase", kbSchema);