import React, { useEffect, useMemo, useState } from "react";
import "./App.css";

const PROJECT_API = "https://sspl-portal-api.onrender.com/api/projects";

const RESEARCHER_API = "https://sspl-portal-api.onrender.com/api/researchers";

const emptyProject = {
    title: "",
    domain: "",
    year: new Date().getFullYear(),
    status: "Ongoing",
    progress: 0,
    description: ""
};

const emptyResearcher = {
    name: "",
    email: "",
    designation: "",
    department: "",
    specialization: "",
    projectId: ""
};

export default function App() {
    const [page, setPage] = useState("Dashboard");
    const [projects, setProjects] = useState([]);
    const [researchers, setResearchers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    const [projectModal, setProjectModal] = useState(false);
    const [researcherModal, setResearcherModal] = useState(false);

    const [editingProject, setEditingProject] = useState(null);
    const [editingResearcher, setEditingResearcher] = useState(null);

    const [projectForm, setProjectForm] = useState(emptyProject);
    const [researcherForm, setResearcherForm] = useState(emptyResearcher);

    const [saving, setSaving] = useState(false);

    async function loadData() {
        setLoading(true);
        setError("");

        try {
            const [projectResponse, researcherResponse] = await Promise.all([
                fetch(PROJECT_API),
                fetch(RESEARCHER_API)
            ]);

            if (!projectResponse.ok || !researcherResponse.ok) {
                throw new Error("Unable to connect to the backend.");
            }

            const projectData = await projectResponse.json();
            const researcherData = await researcherResponse.json();

            setProjects(projectData.projects || []);
            setResearchers(researcherData.researchers || []);
        } catch (err) {
            setError("Backend connection failed. Make sure your server is running on port 5000.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, []);

    const completedProjects = projects.filter(
        p => p.status === "Completed"
    ).length;

    const ongoingProjects = projects.filter(
        p => p.status === "Ongoing"
    ).length;

    const assignedResearchers = researchers.filter(
        r => r.projectId
    ).length;

    const averageProgress = projects.length
        ? Math.round(
            projects.reduce((total, p) => total + Number(p.progress || 0), 0) /
            projects.length
        )
        : 0;

    const filteredProjects = useMemo(() => {
        return projects.filter(project =>
            [
                project.title,
                project.domain,
                project.status,
                project.year
            ].join(" ").toLowerCase().includes(search.toLowerCase())
        );
    }, [projects, search]);

    const filteredResearchers = useMemo(() => {
        return researchers.filter(researcher =>
            [
                researcher.name,
                researcher.email,
                researcher.designation,
                researcher.department,
                researcher.specialization
            ].join(" ").toLowerCase().includes(search.toLowerCase())
        );
    }, [researchers, search]);

    function projectTitle(projectId) {
        const project = projects.find(p => p.id === projectId);
        return project ? project.title : "Not assigned";
    }

    function openAddProject() {
        setEditingProject(null);
        setProjectForm(emptyProject);
        setProjectModal(true);
    }

    function openEditProject(project) {
        setEditingProject(project);
        setProjectForm({
            title: project.title || "",
            domain: project.domain || "",
            year: project.year || new Date().getFullYear(),
            status: project.status || "Ongoing",
            progress: project.progress || 0,
            description: project.description || ""
        });
        setProjectModal(true);
    }

    async function saveProject(e) {
        e.preventDefault();
        setSaving(true);

        try {
            const url = editingProject
                ? `${PROJECT_API}/${editingProject.id}`
                : PROJECT_API;

            const response = await fetch(url, {
                method: editingProject ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(projectForm)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to save project");
            }

            setProjectModal(false);
            setEditingProject(null);
            setProjectForm(emptyProject);
            await loadData();
        } catch (err) {
            alert(err.message);
        } finally {
            setSaving(false);
        }
    }

    async function deleteProject(id) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this project? Researchers assigned to it will become unassigned."
        );

        if (!confirmed) return;

        try {
            const response = await fetch(`${PROJECT_API}/${id}`, {
                method: "DELETE"
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to delete project");
            }

            await loadData();
        } catch (err) {
            alert(err.message);
        }
    }

    function openAddResearcher() {
        setEditingResearcher(null);
        setResearcherForm(emptyResearcher);
        setResearcherModal(true);
    }

    function openEditResearcher(researcher) {
        setEditingResearcher(researcher);
        setResearcherForm({
            name: researcher.name || "",
            email: researcher.email || "",
            designation: researcher.designation || "",
            department: researcher.department || "",
            specialization: researcher.specialization || "",
            projectId: researcher.projectId || ""
        });
        setResearcherModal(true);
    }

    async function saveResearcher(e) {
        e.preventDefault();
        setSaving(true);

        try {
            const url = editingResearcher
                ? `${RESEARCHER_API}/${editingResearcher.id}`
                : RESEARCHER_API;

            const response = await fetch(url, {
                method: editingResearcher ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(researcherForm)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to save researcher");
            }

            setResearcherModal(false);
            setEditingResearcher(null);
            setResearcherForm(emptyResearcher);
            await loadData();
        } catch (err) {
            alert(err.message);
        } finally {
            setSaving(false);
        }
    }

    async function deleteResearcher(id) {
        if (!window.confirm("Are you sure you want to delete this researcher?")) {
            return;
        }

        try {
            const response = await fetch(`${RESEARCHER_API}/${id}`, {
                method: "DELETE"
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to delete researcher");
            }

            await loadData();
        } catch (err) {
            alert(err.message);
        }
    }

    const navigation = [
        { name: "Dashboard", icon: "◫" },
        { name: "Projects", icon: "▤" },
        { name: "Researchers", icon: "♙" },
        { name: "Analytics", icon: "▥" }
    ];

    return (
        <div className="app">
            <aside className="sidebar">
                <div className="brand">
                    <div className="brand-logo">S</div>
                    <div>
                        <h2>ResearchHub</h2>
                        <span>Research & Innovation</span>
                    </div>
                </div>

                <div className="nav-heading">WORKSPACE</div>

                <nav className="navigation">
                    {navigation.map(item => (
                        <button
                            key={item.name}
                            className={`nav-item ${page === item.name ? "active" : ""}`}
                            onClick={() => {
                                setPage(item.name);
                                setSearch("");
                            }}
                        >
                            <span className="nav-icon">{item.icon}</span>
                            {item.name}
                        </button>
                    ))}
                </nav>

                <div className="sidebar-bottom">
                    <div className="sidebar-note">
                        <span className="note-icon">✦</span>
                        <h4>Research & Innovation</h4>
                        <p>A centralized workspace for research activities.</p>
                    </div>

                    <div className="profile">
                        <div className="avatar">A</div>
                        <div>
                            <strong>Administrator</strong>
                            <span>Platform Manager</span>
                        </div>
                    </div>
                </div>
            </aside>

            <main className="main">
                <header className="topbar">
                    <div>
                        <div className="breadcrumb">Workspace / {page}</div>
                        <h1>{page}</h1>
                    </div>

                    <div className="top-actions">
                        <button className="refresh-btn" onClick={loadData}>
                            ↻ Refresh
                        </button>
                        <div className="top-avatar">A</div>
                    </div>
                </header>

                {error && (
                    <div className="error-banner">
                        {error}
                        <button onClick={loadData}>Retry</button>
                    </div>
                )}

                {loading ? (
                    <div className="loading">Loading platform data...</div>
                ) : (
                    <>
                        {page === "Dashboard" && (
                            <Dashboard
                                projects={projects}
                                researchers={researchers}
                                completedProjects={completedProjects}
                                ongoingProjects={ongoingProjects}
                                assignedResearchers={assignedResearchers}
                                averageProgress={averageProgress}
                                projectTitle={projectTitle}
                                onProjects={() => setPage("Projects")}
                                onResearchers={() => setPage("Researchers")}
                                onAddProject={openAddProject}
                            />
                        )}

                        {page === "Projects" && (
                            <section className="content">
                                <div className="section-heading">
                                    <div>
                                        <h2>Research Projects</h2>
                                        <p>Manage and monitor all research projects.</p>
                                    </div>
                                    <button className="primary-btn" onClick={openAddProject}>
                                        + Add Project
                                    </button>
                                </div>

                                <div className="toolbar">
                                    <input
                                        type="search"
                                        placeholder="Search projects by title, domain or status..."
                                        value={search}
                                        onChange={e => setSearch(e.target.value)}
                                    />
                                    <span>{filteredProjects.length} projects</span>
                                </div>

                                <ProjectTable
                                    projects={filteredProjects}
                                    onEdit={openEditProject}
                                    onDelete={deleteProject}
                                />
                            </section>
                        )}

                        {page === "Researchers" && (
                            <section className="content">
                                <div className="section-heading">
                                    <div>
                                        <h2>Research Team</h2>
                                        <p>Manage researchers and their project assignments.</p>
                                    </div>
                                    <button className="primary-btn" onClick={openAddResearcher}>
                                        + Add Researcher
                                    </button>
                                </div>

                                <div className="toolbar">
                                    <input
                                        type="search"
                                        placeholder="Search by name, email, department..."
                                        value={search}
                                        onChange={e => setSearch(e.target.value)}
                                    />
                                    <span>{filteredResearchers.length} researchers</span>
                                </div>

                                <ResearcherTable
                                    researchers={filteredResearchers}
                                    projectTitle={projectTitle}
                                    onEdit={openEditResearcher}
                                    onDelete={deleteResearcher}
                                />
                            </section>
                        )}

                        {page === "Analytics" && (
                            <Analytics
                                projects={projects}
                                researchers={researchers}
                                completedProjects={completedProjects}
                                ongoingProjects={ongoingProjects}
                                assignedResearchers={assignedResearchers}
                                averageProgress={averageProgress}
                            />
                        )}
                    </>
                )}
            </main>

            {projectModal && (
                <div className="modal-overlay" onClick={() => setProjectModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <div>
                                <h2>{editingProject ? "Edit Project" : "Add New Project"}</h2>
                                <p>Enter the research project details.</p>
                            </div>
                            <button className="close-btn" onClick={() => setProjectModal(false)}>
                                ×
                            </button>
                        </div>

                        <form onSubmit={saveProject}>
                            <label>Project Title *</label>
                            <input
                                required
                                value={projectForm.title}
                                onChange={e => setProjectForm({
                                    ...projectForm,
                                    title: e.target.value
                                })}
                                placeholder="Enter project title"
                            />

                            <label>Research Domain *</label>
                            <input
                                required
                                value={projectForm.domain}
                                onChange={e => setProjectForm({
                                    ...projectForm,
                                    domain: e.target.value
                                })}
                                placeholder="e.g. Artificial Intelligence"
                            />

                            <div className="form-row">
                                <div>
                                    <label>Year *</label>
                                    <input
                                        required
                                        type="number"
                                        min="2000"
                                        max="2100"
                                        value={projectForm.year}
                                        onChange={e => setProjectForm({
                                            ...projectForm,
                                            year: e.target.value
                                        })}
                                    />
                                </div>

                                <div>
                                    <label>Status *</label>
                                    <select
                                        value={projectForm.status}
                                        onChange={e => setProjectForm({
                                            ...projectForm,
                                            status: e.target.value
                                        })}
                                    >
                                        <option>Ongoing</option>
                                        <option>Completed</option>
                                    </select>
                                </div>
                            </div>

                            <label>Progress: {projectForm.progress}%</label>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={projectForm.progress}
                                onChange={e => setProjectForm({
                                    ...projectForm,
                                    progress: Number(e.target.value)
                                })}
                            />

                            <label>Description</label>
                            <textarea
                                rows="3"
                                value={projectForm.description}
                                onChange={e => setProjectForm({
                                    ...projectForm,
                                    description: e.target.value
                                })}
                                placeholder="Describe the research project..."
                            />

                            <div className="modal-actions">
  <button
    type="button"
    className="secondary-btn"
    onClick={() => setProjectModal(false)}
  >
    Cancel
  </button>

  <button
    type="submit"
    className="primary-btn"
    disabled={saving}
  >
    {saving
      ? "Saving..."
      : editingProject
      ? "Update Project"
      : "Save Project"}
  </button>
</div>
          </form>
        </div>
      </div>
    )}

    {researcherModal && (
      <div className="modal-overlay">
        <div className="modal">
          <div className="modal-header">
            <h2>
              {editingResearcher ? "Edit Researcher" : "Add Researcher"}
            </h2>
            <button
              type="button"
              className="close-btn"
              onClick={() => setResearcherModal(false)}
            >
              ×
            </button>
          </div>

          <form onSubmit={saveResearcher}>
            <label>Name</label>
            <input
              type="text"
              value={researcherForm.name}
              onChange={(e) =>
                setResearcherForm({
                  ...researcherForm,
                  name: e.target.value
                })
              }
              required
            />

            <label>Email</label>
            <input
              type="email"
              value={researcherForm.email}
              onChange={(e) =>
                setResearcherForm({
                  ...researcherForm,
                  email: e.target.value
                })
              }
              required
            />

            <label>Designation</label>
            <input
              type="text"
              value={researcherForm.designation}
              onChange={(e) =>
                setResearcherForm({
                  ...researcherForm,
                  designation: e.target.value
                })
              }
              required
            />

            <label>Department</label>
            <input
              type="text"
              value={researcherForm.department}
              onChange={(e) =>
                setResearcherForm({
                  ...researcherForm,
                  department: e.target.value
                })
              }
              required
            />

            <label>Specialization</label>
            <input
              type="text"
              value={researcherForm.specialization}
              onChange={(e) =>
                setResearcherForm({
                  ...researcherForm,
                  specialization: e.target.value
                })
              }
              required
            />

            <label>Assign Project</label>
            <select
              value={researcherForm.projectId}
              onChange={(e) =>
                setResearcherForm({
                  ...researcherForm,
                  projectId: e.target.value
                })
              }
            >
              <option value="">Not assigned</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.title}
                </option>
              ))}
            </select>

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setResearcherModal(false)}
              >
                Cancel
              </button>

              <button type="submit" className="primary-btn">
                {editingResearcher ? "Save Changes" : "Add Researcher"}
              </button>
            </div>
          </form>
        </div>
      </div>
    )}
  </div>
);
}

function Stat({ title, value, icon }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div>
        <p>{title}</p>
        <h2>{value}</h2>
      </div>
    </div>
  );
}

function ProjectTable({ projects, onEdit, onDelete, loading }) {
  if (loading) return <p>Loading projects...</p>;

  if (!projects.length) {
    return <p className="empty-state">No projects found.</p>;
  }

  return (
    <div className="table-container">
      <table>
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
              <td>
                <span className={`status ${project.status?.toLowerCase()}`}>
                  {project.status}
                </span>
              </td>
              <td>
                <div className="progress-container">
                  <div
                    className="progress-bar"
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
                {project.progress}%
              </td>
              <td>
                <button onClick={() => onEdit(project)}>Edit</button>
                <button onClick={() => onDelete(project.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Dashboard({
  projects = [],
  researchers = [],
  completedProjects = 0,
  ongoingProjects = 0,
  assignedResearchers = 0,
  averageProgress = 0,
  projectTitle,
  onProjects,
  onResearchers,
  onAddProject
}) {
  return (
    <section className="content">
      <div className="section-heading">
        <div>
          <h2>Research Dashboard</h2>
          <p>Welcome to the SSPL Research and Innovation Portal.</p>
        </div>
        <button className="primary-btn" onClick={onAddProject}>
          + Add Project
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Projects</h3>
          <h2>{projects.length}</h2>
        </div>

        <div className="stat-card">
          <h3>Completed Projects</h3>
          <h2>{completedProjects}</h2>
        </div>

        <div className="stat-card">
          <h3>Ongoing Projects</h3>
          <h2>{ongoingProjects}</h2>
        </div>

        <div className="stat-card">
          <h3>Total Researchers</h3>
          <h2>{researchers.length}</h2>
        </div>

        <div className="stat-card">
          <h3>Assigned Researchers</h3>
          <h2>{assignedResearchers}</h2>
        </div>

        <div className="stat-card">
          <h3>Average Progress</h3>
          <h2>{averageProgress}%</h2>
        </div>
      </div>

      <div className="section-heading">
        <h2>Quick Actions</h2>
      </div>

      <div className="modal-actions">
        <button className="primary-btn" onClick={onProjects}>
          View Projects
        </button>

        <button className="secondary-btn" onClick={onResearchers}>
          View Researchers
        </button>
      </div>

      {projects.length === 0 && (
        <p>No research projects have been added yet.</p>
      )}
    </section>
  );
}
function ResearcherTable({
  researchers,
  getProjectTitle,
  onEdit,
  onDelete,
  loading
}) {
  if (loading) return <p>Loading researchers...</p>;

  if (!researchers.length) {
    return <p className="empty-state">No researchers found.</p>;
  }

  return (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Designation</th>
            <th>Department</th>
            <th>Specialization</th>
            <th>Assigned Project</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {researchers.map((researcher) => (
            <tr key={researcher.id}>
              <td>{researcher.name}</td>
              <td>{researcher.email}</td>
              <td>{researcher.designation}</td>
              <td>{researcher.department}</td>
              <td>{researcher.specialization}</td>
              <td>{getProjectTitle(researcher.projectId)}</td>
              <td>
                <button onClick={() => onEdit(researcher)}>Edit</button>
                <button onClick={() => onDelete(researcher.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">▤</div>
      <p>{message}</p>
    </div>
  );
}

App; 

