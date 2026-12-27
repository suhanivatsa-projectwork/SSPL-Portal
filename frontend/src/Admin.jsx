import React, { useEffect, useState } from "react";
import "./Admin.css";

const API = "http://localhost:5000/api/projects";

const emptyForm = {
  title: "",
  domain: "",
  year: new Date().getFullYear(),
  status: "Ongoing",
  progress: 0,
  description: ""
};

function Admin() {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const loadProjects = async () => {
    try {
      const response = await fetch(API);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load projects.");
      }

      setProjects(data.projects);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditId(null);
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const projectData = {
      ...form,
      year: Number(form.year),
      progress: Number(form.progress)
    };

    try {
      const response = await fetch(
        editId ? `${API}/${editId}` : API,
        {
          method: editId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(projectData)
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save project.");
      }

      setMessage(data.message);
      resetForm();
      await loadProjects();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (project) => {
    setEditId(project.id);
    setForm({
      title: project.title,
      domain: project.domain,
      year: project.year,
      status: project.status,
      progress: project.progress,
      description: project.description
    });

    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project?"
    );

    if (!confirmed) return;

    setMessage("");

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete project.");
      }

      setMessage(data.message);

      if (editId === id) {
        resetForm();
      }

      await loadProjects();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const ongoing = projects.filter(
    (project) => project.status === "Ongoing"
  ).length;

  const completed = projects.filter(
    (project) => project.status === "Completed"
  ).length;

  return (
    <div className="admin-page">
      <div className="admin-header">
        <p className="admin-label">SSPL RESEARCH PORTAL</p>
        <h1>Admin Dashboard</h1>
        <p>Manage research projects and monitor their progress.</p>
      </div>

      {/* DASHBOARD STATISTICS */}
      <div className="admin-stats">
        <div className="admin-stat">
          <span>Total Projects</span>
          <h2>{projects.length}</h2>
        </div>

        <div className="admin-stat">
          <span>Ongoing Projects</span>
          <h2>{ongoing}</h2>
        </div>

        <div className="admin-stat">
          <span>Completed Projects</span>
          <h2>{completed}</h2>
        </div>
      </div>

      {/* ADD / EDIT FORM */}
      <div className="admin-form-box">
        <h2>{editId ? "Edit Project" : "Add New Project"}</h2>

        <form onSubmit={handleSubmit}>
          <label>Project Title</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Enter project title"
            required
          />

          <label>Research Domain</label>
          <input
            name="domain"
            value={form.domain}
            onChange={handleChange}
            placeholder="e.g. Semiconductor Technology"
            required
          />

          <label>Year</label>
          <input
            type="number"
            name="year"
            value={form.year}
            onChange={handleChange}
            min="1900"
            max="2100"
            required
          />

          <label>Project Status</label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="Ongoing">Ongoing</option>
            <option value="Completed">Completed</option>
          </select>

          <label>Progress: {form.progress}%</label>
          <input
            type="range"
            name="progress"
            min="0"
            max="100"
            value={form.progress}
            onChange={handleChange}
          />

          <label>Project Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe the research project"
            rows="4"
            required
          />

          <div className="admin-form-buttons">
            <button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editId
                ? "Update Project"
                : "Add Project"}
            </button>

            {editId && (
              <button
                type="button"
                className="admin-cancel"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {message && <p className="admin-message">{message}</p>}
      </div>

      {/* PROJECT MANAGEMENT TABLE */}
      <div className="admin-table-box">
        <h2>Manage Research Projects</h2>

        {loading ? (
          <p>Loading projects...</p>
        ) : projects.length === 0 ? (
          <p>No projects available.</p>
        ) : (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Domain</th>
                  <th>Year</th>
                  <th>Status</th>
                  <th>Progress</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {projects.map((project) => (
                  <tr key={project.id}>
                    <td>{project.title}</td>
                    <td>{project.domain}</td>
                    <td>{project.year}</td>
                    <td>{project.status}</td>
                    <td>{project.progress}%</td>
                    <td>
                      <div className="admin-actions">
                        <button
                          type="button"
                          onClick={() => handleEdit(project)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="admin-delete"
                          onClick={() => handleDelete(project.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Admin;