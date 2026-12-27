const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();

const filePath = path.join(__dirname, "../data/researchers.json");
const projectsPath = path.join(__dirname, "../data/projects.json");

function readResearchers() {
    if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, "[]");
    }

    return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function saveResearchers(researchers) {
    fs.writeFileSync(filePath, JSON.stringify(researchers, null, 2));
}

function validProject(projectId) {
    if (!projectId) return true;

    if (!fs.existsSync(projectsPath)) return false;

    const projects = JSON.parse(fs.readFileSync(projectsPath, "utf8"));
    return projects.some(project => project.id === projectId);
}

router.get("/", (req, res) => {
    try {
        res.json({
            success: true,
            researchers: readResearchers()
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to read researchers" });
    }
});

router.post("/", (req, res) => {
    try {
        const {
            name,
            email,
            designation,
            department,
            specialization,
            projectId
        } = req.body;

        if (!name || !email || !designation || !department) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required researcher fields"
            });
        }

        if (!validProject(projectId)) {
            return res.status(400).json({
                success: false,
                message: "Selected project does not exist"
            });
        }

        const researchers = readResearchers();

        if (researchers.some(r => r.email.toLowerCase() === email.trim().toLowerCase())) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered"
            });
        }

        const researcher = {
            id: Date.now().toString(),
            name: name.trim(),
            email: email.trim().toLowerCase(),
            designation: designation.trim(),
            department: department.trim(),
            specialization: specialization || "",
            projectId: projectId || ""
        };

        researchers.push(researcher);
        saveResearchers(researchers);

        res.status(201).json({ success: true, researcher });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to add researcher" });
    }
});

router.put("/:id", (req, res) => {
    try {
        const researchers = readResearchers();
        const index = researchers.findIndex(r => r.id === req.params.id);

        if (index === -1) {
            return res.status(404).json({
                success: false,
                message: "Researcher not found"
            });
        }

        const {
            name,
            email,
            designation,
            department,
            specialization,
            projectId
        } = req.body;

        if (!name || !email || !designation || !department) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required researcher fields"
            });
        }

        if (!validProject(projectId)) {
            return res.status(400).json({
                success: false,
                message: "Selected project does not exist"
            });
        }

        const duplicate = researchers.some(
            r => r.id !== req.params.id &&
                r.email.toLowerCase() === email.trim().toLowerCase()
        );

        if (duplicate) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered"
            });
        }

        researchers[index] = {
            ...researchers[index],
            name: name.trim(),
            email: email.trim().toLowerCase(),
            designation: designation.trim(),
            department: department.trim(),
            specialization: specialization || "",
            projectId: projectId || ""
        };

        saveResearchers(researchers);

        res.json({ success: true, researcher: researchers[index] });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to update researcher" });
    }
});

router.delete("/:id", (req, res) => {
    try {
        const researchers = readResearchers();
        const updated = researchers.filter(r => r.id !== req.params.id);

        if (updated.length === researchers.length) {
            return res.status(404).json({
                success: false,
                message: "Researcher not found"
            });
        }

        saveResearchers(updated);
        res.json({ success: true, message: "Researcher deleted successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Unable to delete researcher" });
    }
});

module.exports = router;