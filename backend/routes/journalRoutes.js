const express = require("express");
const router = express.Router();

const Journal = require("../models/journals");

// 1. Save a journal entry
router.post("/", async (req, res) => {
    try {
        const { mood, text, pattern, patterns } = req.body;

        if (!mood || !text) {
            return res.status(400).json({
                message: "Mood and journal text are required."
            });
        }

        const newJournal = new Journal({
            mood,
            text,
            pattern: pattern || "No pattern detected",
            patterns: patterns || []
        });

        await newJournal.save();

        res.status(201).json({
            message: "Journal saved successfully!",
            journal: newJournal
        });

    } catch (error) {
        res.status(500).json({
            message: "Error saving journal",
            error: error.message
        });
    }
});


// 2. Get all journal entries
router.get("/", async (req, res) => {
    try {
        const journals = await Journal.find().sort({ date: -1 });

        res.json(journals);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching journals",
            error: error.message
        });
    }
});


// 3. Delete all journal entries
router.delete("/", async (req, res) => {
    try {
        await Journal.deleteMany({});

        res.json({
            message: "Journal history cleared successfully!"
        });

    } catch (error) {
        res.status(500).json({
            message: "Error deleting journals",
            error: error.message
        });
    }
});

module.exports = router;