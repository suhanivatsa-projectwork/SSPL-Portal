const express = require("express");
const cors = require("cors");

const projectsRoutes = require("./routes/projects");
const researchersRoutes = require("./routes/researchers");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "SSPL Research Platform API is running"
    });
});

app.get("/api/health", (req, res) => {
    res.json({ success: true, message: "Server is healthy" });
});

app.use("/api/projects", projectsRoutes);
app.use("/api/researchers", researchersRoutes);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({
        success: false,
        message: "Internal server error"
    });
});
const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});
