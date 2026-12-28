const clearHistoryBtn =
    document.getElementById("clearHistoryBtn");

document.addEventListener("DOMContentLoaded", function () {
    
// Guided journal steps
    const stepOne = document.getElementById("stepOne");
    const stepTwo = document.getElementById("stepTwo");
    const stepThree = document.getElementById("stepThree");
    const stepProgress = document.getElementById("stepProgress");
    const stepLabel = document.getElementById("stepLabel");
    const stepName = document.getElementById("stepName");

    // Step 1 → Step 2
    document.getElementById("moodNextBtn").onclick = function () {
        if (document.getElementById("mood").value === "") {
            alert("Please select your mood first!");
            return;
        }

        stepOne.hidden = true;
        stepTwo.hidden = false;

        stepProgress.style.width = "66%";
        stepLabel.textContent = "STEP 2 OF 3";
        stepName.textContent = "Your Thoughts";
    };

    // Step 2 → Step 1
    document.getElementById("backToMoodBtn").onclick = function () {
        stepTwo.hidden = true;
        stepOne.hidden = false;

        stepProgress.style.width = "33%";
        stepLabel.textContent = "STEP 1 OF 3";
        stepName.textContent = "Mood Check-in";
    };

    // Start a new journal entry
    document.getElementById("newEntryBtn").onclick = function () {
        stepThree.hidden = true;
        stepOne.hidden = false;
        document.getElementById("analysisResult").hidden = true;

       document.getElementById("mood").value = "";
        document.getElementById("journalText").value = "";
        charCount.textContent = "0";

        

        stepProgress.style.width = "33%";
        stepLabel.textContent = "STEP 1 OF 3";
        stepName.textContent = "Mood Check-in";
    };

    // Navigation tabs
    const journalTab = document.getElementById("journalTab");
    const entriesTab = document.getElementById("entriesTab");
    const insightsTab = document.getElementById("insightsTab");

    function showTab(tab) {
        journalTab.hidden = tab !== "journal";
        entriesTab.hidden = tab !== "entries";
        insightsTab.hidden = tab !== "insights";

        document.querySelectorAll(".tab-btn").forEach(function (btn) {
            btn.classList.remove("active");
        });

        document.getElementById(
            tab === "journal" ? "journalTabBtn" :
            tab === "entries" ? "entriesTabBtn" :
            "insightsTabBtn"
        ).classList.add("active");
    }

    document.getElementById("journalTabBtn").onclick = () => showTab("journal");
    document.getElementById("entriesTabBtn").onclick = () => showTab("entries");
    document.getElementById("insightsTabBtn").onclick = () => showTab("insights");

    const startbtn = document.getElementById("startbtn");
    const journalPage = document.getElementById("journalPage");

    startbtn.onclick = function () {
        document.querySelector(".one").hidden = true;
        journalPage.hidden = false;
    };

  
    const saveBtn = document.getElementById("saveBtn");
    const journalInput = document.getElementById("journalText");
    const charCount = document.getElementById("charCount");

    journalInput.addEventListener("input", function () {
        charCount.textContent = journalInput.value.length;
    });

    function animateScore(target) {
    const scoreElement = document.getElementById("analysisScore");
    const scoreFill = document.getElementById("scoreFill");

    let current = 0;
    if (target <= 0) {
    scoreElement.textContent = "0%";
    scoreFill.style.width = "0%";
    return;
}

    scoreFill.style.width = "0%";
    scoreElement.textContent = "0%";

    const animation = setInterval(function () {
        current++;

        scoreElement.textContent = current + "%";
        scoreFill.style.width = current + "%";

        if (current >= target) {
            clearInterval(animation);
        }
    }, 15);
}

    saveBtn.addEventListener("click", async function () {

        const mood = document.getElementById("mood").value;
        const journalText = document.getElementById("journalText").value;

        if (mood === "" || journalText.trim() === "") {
            alert("Please select your mood and write something!");
            return;
        }

        const result = analyzeThought(journalText);


        document.getElementById("analysisResult").hidden = false;
        stepTwo.hidden = true;
        stepThree.hidden = false;

        stepProgress.style.width = "100%";
        stepLabel.textContent = "STEP 3 OF 3";
        stepName.textContent = "Thought Analysis";
        // Display score
        animateScore(result.score);

        document.getElementById("scoreExplanation").textContent =
            result.patterns.length + " of 6 pattern categories matched";

        // Display detected patterns
        const patternResults = document.getElementById("patternResults");

        patternResults.innerHTML = "";

        if (result.patterns.length === 0) {

            const message = document.createElement("p");
            message.textContent = "No clear pattern detected. Keep reflecting on your thoughts.";

            patternResults.appendChild(message);

        } else {

            result.patterns.forEach(function(item) {

                const card = document.createElement("div");
                card.className = "pattern-card";

                const heading = document.createElement("h3");
                heading.textContent = item.name;


                const explanationLabel = document.createElement("small");
                explanationLabel.textContent = "DESCRIPTION";
                explanationLabel.className = "pattern-label";

                const explanation = document.createElement("p");
                explanation.textContent = item.explanation;

                const reflectionLabel = document.createElement("small");
                reflectionLabel.textContent = "REFLECTION";
                reflectionLabel.className = "pattern-label reflection-label";

                const suggestion = document.createElement("p");
                suggestion.textContent = item.suggestion;

                card.appendChild(heading);
                card.appendChild(explanationLabel);
                card.appendChild(explanation);
                card.appendChild(reflectionLabel);
                card.appendChild(suggestion);

                patternResults.appendChild(card);


            });

        }
                // Save journal entry in MongoDB
        try {
            const response = await fetch("/api/journals", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    mood: mood,
                    text: journalText,
                    pattern: result.patterns.length > 0
                        ? result.patterns.map(item => item.name).join(", ")
                        : "No pattern detected",
                    patterns: result.patterns.map(item => item.name)
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            alert("Journal saved successfully!");

            await displayHistory();
            await updateStats();

           


        } catch (error) {
            console.error("Save error:", error);
            alert("Unable to save journal. Please try again.");
        }

        

        

    });



    
function analyzeThought(thought) {

    // Convert text to lowercase and normalize punctuation
    const text = thought
        .toLowerCase()
        .replace(/[’]/g, "'")
        .replace(/[^\w\s']/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    const rules = [

        {
            name: "Possible Overgeneralisation",
            phrases: [
                "always fail",
                "always mess up",
                "never succeed",
                "never get anything right",
                "nothing ever goes right",
                "every time i fail",
                "i fail every time",
                "i always make mistakes",
                "things never work out",
                "i never learn"
            ],
            explanation: "One or a few negative experiences may be treated as if they happen all the time.",
            suggestion: "Can you remember an occasion when things went differently or went well?"
        },

        {
            name: "Possible Future Worrying",
            phrases: [
                "what if",
                "worried about the future",
                "scared about the future",
                "afraid of what will happen",
                "might fail",
                "i will fail",
                "something bad will happen",
                "i am going to fail",
                "what will happen if",
                "i cannot stop worrying"
            ],
            explanation: "Your thoughts may be focused on uncertain future events.",
            suggestion: "What is one small thing you can control today?"
        },

        {
            name: "Possible Negative Self-Talk",
            phrases: [
                "i am useless",
                "i'm useless",
                "i am worthless",
                "i'm worthless",
                "not good enough",
                "can't do anything right",
                "i am a failure",
                "i'm a failure",
                "i am not capable",
                "i hate myself",
                "i am not talented",
                "i am stupid"
            ],
            explanation: "You may be using harsh or negative language about yourself.",
            suggestion: "What would you say to a friend who was feeling this way?"
        },

        {
            name: "Possible Catastrophising",
            phrases: [
                "my life is ruined",
                "everything is over",
                "this is the worst thing ever",
                "my whole life is over",
                "everything will go wrong",
                "my future is destroyed",
                "there is no way out",
                "nothing can be fixed",
                "this will ruin everything",
                "my life is over"
            ],
            explanation: "A difficult situation may be viewed as having an extremely negative outcome.",
            suggestion: "What are some other possible outcomes besides the worst-case scenario?"
        },

        {
            name: "Possible Social Comparison",
            phrases: [
                "everyone is better than me",
                "everyone is ahead of me",
                "i am behind everyone",
                "others are better than me",
                "my friends are more successful",
                "everyone is doing better",
                "i am not as good as them",
                "they are more talented than me",
                "everyone is progressing except me",
                "i will never be like them"
            ],
            explanation: "You may be comparing yourself negatively with other people.",
            suggestion: "Can you focus on your own progress instead of someone else's journey?"
        },

        {
            name: "Possible All-or-Nothing Thinking",
            phrases: [
                "complete failure",
                "total failure",
                "if i don't win i am a failure",
                "if i am not perfect",
                "either i succeed or i fail",
                "nothing less than perfect",
                "i must be perfect",
                "if i make one mistake",
                "i failed at everything",
                "i am either the best or nothing"
            ],
            explanation: "A situation may be viewed in extreme terms, as either complete success or complete failure.",
            suggestion: "Can something be partly successful even if it isn't perfect?"
        }

    ];

    let detectedPatterns = [];

    rules.forEach(function(rule) {

        let matchedPhrases = rule.phrases.filter(function(phrase) {

            // Match complete phrases instead of partial words
            const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const pattern = new RegExp("\\b" + escaped + "\\b");

            // Basic negation check
            const match = text.match(pattern);

            if (!match) return false;

            const beforePhrase = text.substring(0, match.index);

            const hasNegation = /\b(not|don't|do not|never|isn't|am not|cannot)\s+\w*\s*$/.test(beforePhrase);

            return !hasNegation;
        });

        if (matchedPhrases.length > 0) {

            detectedPatterns.push({
                name: rule.name,
                matchedPhrases: matchedPhrases,
                explanation: rule.explanation,
                suggestion: rule.suggestion
            });

        }

    });

    let score = Math.round(
        (detectedPatterns.length / rules.length) * 100
    );

    return {
        patterns: detectedPatterns,
        score: score
    };
}



    async function displayHistory() {

    const history = document.getElementById("journalHistory");

    try {
        const response = await fetch("/api/journals");

        if (!response.ok) {
            throw new Error("Unable to fetch journals");
        }

        let entries = await response.json();

        history.innerHTML = "";

        if (entries.length === 0) {
            history.innerHTML = "<p>No previous entries yet.</p>";
            return;
        }

        entries.forEach(function (entry) {

            const card = document.createElement("div");
            card.className = "history-card";

            const moodHeading = document.createElement("h3");

            const moodIcons = {
                Happy: "😊",
                Calm: "😌",
                Sad: "😔",
                Anxious: "😟",
                Angry: "😠",
                Confused: "😕"
            };

            moodHeading.textContent =
                (moodIcons[entry.mood] || "📝") + " " + entry.mood;

            const thought = document.createElement("p");
            thought.textContent = entry.text;

            const pattern = document.createElement("p");
            pattern.textContent = "Pattern: " + entry.pattern;

            const date = document.createElement("small");
            date.textContent = new Date(entry.date).toLocaleString();

            card.appendChild(moodHeading);
            card.appendChild(thought);
            card.appendChild(pattern);
            card.appendChild(date);

            history.appendChild(card);

        });

    } catch (error) {
        console.error("History error:", error);
        history.textContent = "Unable to load journal history.";
    }
}

    clearHistoryBtn.addEventListener("click", async function () {

    const confirmDelete = confirm(
        "Are you sure you want to delete all journal entries?"
    );

    if (confirmDelete) {

        try {
            const response = await fetch("/api/journals", {
                method: "DELETE"
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            await displayHistory();
            await updateStats();

            alert("Journal history cleared!");

        } catch (error) {
            console.error("Delete error:", error);
            alert("Unable to clear journal history.");
        }

    }

});
    async function updateStats() {

    try {
        const response = await fetch("/api/journals");

        if (!response.ok) {
            throw new Error("Unable to fetch statistics");
        }

        let entries = await response.json();

        document.getElementById("totalEntries").textContent =
            entries.length;

        let patternCount = {};

        entries.forEach(function(entry) {

            let patterns = entry.patterns || [];

            patterns.forEach(function(pattern) {

                patternCount[pattern] =
                    (patternCount[pattern] || 0) + 1;

            });

        });

        let mostCommon = "-";
        let highestCount = 0;

        for (let pattern in patternCount) {

            if (patternCount[pattern] > highestCount) {
                highestCount = patternCount[pattern];
                mostCommon = pattern;
            }

        }

        document.getElementById("commonPattern").textContent =
            mostCommon;

    } catch (error) {
        console.error("Statistics error:", error);
    }
}
      

    displayHistory();
    updateStats();

});
