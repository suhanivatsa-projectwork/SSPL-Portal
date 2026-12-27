const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();
const filePath = path.join(__dirname, "../data/projects.json");

function readProjects() {
    if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, "[]");
    }

    return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function saveProjects(projects) {
    fs.writeFileSync(filePath, JSON.stringify(projects, null, 2));
}

router.get("/", (req, res) => {
    try {
        res.json({
            success: true,
            projects: readProjects()
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to read projects" });
    }
});

router.post("/", (req, res) => {
    try {
        const { title, domain, year, status, progress, description } = req.body;

        if (!title || !domain || !year || !status) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required project fields"
            });
        }

        const projects = readProjects();

        const project = {
            id: Date.now().toString(),
            title: title.trim(),
            domain: domain.trim(),
            year: Number(year),
            status,
            progress: Math.min(100, Math.max(0, Number(progress) || 0)),
            description: description || ""
        };

        projects.push(project);
        saveProjects(projects);

        res.status(201).json({ success: true, project });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to add project" });
    }
});

router.put("/:id", (req, res) => {
    try {
        const projects = readProjects();
        const index = projects.findIndex(p => p.id === req.params.id);

        if (index === -1) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const { title, domain, year, status, progress, description } = req.body;

        if (!title || !domain || !year || !status) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required project fields"
            });
        }

        projects[index] = {
            ...projects[index],
            title: title.trim(),
            domain: domain.trim(),
            year: Number(year),
            status,
            progress: Math.min(100, Math.max(0, Number(progress) || 0)),
            description: description || ""
        };

        saveProjects(projects);

        res.json({ success: true, project: projects[index] });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to update project" });
    }
});

router.delete("/:id", (req, res) => {
    try {
        const projects = readProjects();
        const updated = projects.filter(p => p.id !== req.params.id);

        if (updated.length === projects.length) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        saveProjects(updated);
        res.json({ success: true, message: "Project deleted successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to delete project" });
    }
});

module.exports = router;