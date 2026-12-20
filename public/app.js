document.addEventListener("DOMContentLoaded", function () {
    const startbtn = document.getElementById("startbtn");
    const journalPage = document.getElementById("journalPage");
    const one = document.querySelector(".one");

    startbtn.onclick = function () {
        one.style.display = "none";
        journalPage.hidden = false;
    };

  
    const saveBtn = document.getElementById("saveBtn");

    saveBtn.addEventListener("click", function () {

        const mood = document.getElementById("mood").value;
        const journalText = document.getElementById("journalText").value;

        if (mood === "" || journalText.trim() === "") {
            alert("Please select your mood and write something!");
            return;
        }

        const result = analyzeThought(journalText);


        document.getElementById("analysisResult").hidden = false;

        // Display score
        document.getElementById("analysisScore").textContent =
            result.score + "%";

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

                const matched = document.createElement("p");
                matched.textContent = "Matched phrase: " + item.matchedPhrases.join(", ");

                const explanation = document.createElement("p");
                explanation.textContent = item.explanation;

                const suggestion = document.createElement("p");
                suggestion.textContent = "Reflection: " + item.suggestion;

                card.appendChild(heading);
                card.appendChild(matched);
                card.appendChild(explanation);
                card.appendChild(suggestion);

                patternResults.appendChild(card);

            });

        }

        const journal = {
            mood: mood,
            text: journalText,

            pattern: result.patterns.length > 0
                ? result.patterns.map(p => p.name).join(", ")
                : "No clear pattern detected",

            patterns: result.patterns.map(p => p.name),

            date: new Date().toLocaleString()
        };

        let entries = JSON.parse(localStorage.getItem("journals")) || [];

        entries.unshift(journal);

        localStorage.setItem("journals", JSON.stringify(entries));

        displayHistory();
        updateStats();

        document.getElementById("mood").value = "";
        document.getElementById("journalText").value = "";

    });



    function analyzeThought(thought) {

    const text = thought.toLowerCase();

    // Each rule contains phrases that may indicate a thought pattern.
    const rules = [
        {
            name: "Possible Overgeneralisation",
            phrases: [
                "always fail",
                "never succeed",
                "nothing ever goes right",
                "every time i fail"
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
                "might fail"
            ],
            explanation: "Your thoughts appear focused on uncertain future events.",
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
                "can't do anything right"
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
                "my whole life is over"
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
                "others are better than me"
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
                "if i am not perfect"
            ],
            explanation: "A situation may be viewed in extreme terms, as either complete success or complete failure.",
            suggestion: "Can something be partly successful even if it isn't perfect?"
        }
    ];

    let detectedPatterns = [];

  
    rules.forEach(function(rule) {

        let matchedPhrases = rule.phrases.filter(function(phrase) {
            return text.includes(phrase);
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


    function displayHistory() {

        const history = document.getElementById("journalHistory");

        let entries = JSON.parse(localStorage.getItem("journals")) || [];

        history.innerHTML = "";

        if (entries.length === 0) {
            history.innerHTML = "<p>No previous entries yet.</p>";
            return;
        }

        entries.forEach(function (entry) {

            const card = document.createElement("div");

            card.className = "history-card";

            const moodHeading = document.createElement("h3");
            moodHeading.textContent = entry.mood;

            const thought = document.createElement("p");
            thought.textContent = entry.text;

            const pattern = document.createElement("p");
            pattern.textContent = "Pattern: " + entry.pattern;

            const date = document.createElement("small");
            date.textContent = entry.date;

            card.appendChild(moodHeading);
            card.appendChild(thought);
            card.appendChild(pattern);
            card.appendChild(date);

            history.appendChild(card);

        });
    }

    const clearHistoryBtn = document.getElementById("clearHistoryBtn");

    clearHistoryBtn.addEventListener("click", function () {

        const confirmDelete = confirm("Are you sure you want to delete all journal entries?");

        if (confirmDelete) {

            localStorage.removeItem("journals");

            displayHistory();
            updateStats();

            alert("Journal history cleared!");

        }

    });

    function updateStats() {

        let entries = JSON.parse(localStorage.getItem("journals")) || [];

        document.getElementById("totalEntries").textContent = entries.length;

        let patternCount = {};

        entries.forEach(function(entry) {

            let patterns = entry.patterns || [];

            patterns.forEach(function(pattern) {

                patternCount[pattern] = (patternCount[pattern] || 0) + 1;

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

            document.getElementById("commonPattern").textContent = mostCommon;
        }
      

    displayHistory();
    updateStats();

});
