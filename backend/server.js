const connectDB = require("./database");
const express = require("express");
const path = require("path");
const journalRoutes = require("./routes/journalRoutes");

const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use("/api/journals", journalRoutes);

app.use(express.static(path.join(__dirname, "../public")));

app.get("/api/test", (req, res) => {
    res.json({
        message: "MindSpace backend is working!"
    });
});

connectDB().then(()=>{
    app.listen(PORT, () => {
        console.log(`MindSpace server running at http://localhost:${PORT}`);
    });
});
    
