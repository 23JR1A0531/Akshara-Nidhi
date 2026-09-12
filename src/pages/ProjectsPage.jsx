import React, { useEffect, useMemo, useState } from "react";
import Sidebar from "../components/Sidebar";
import "./ProjectsPage.css";

const API = "http://127.0.0.1:5000";

const getToken = () => localStorage.getItem("token");
const getUserId = () => Number(localStorage.getItem("user_id"));

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

async function readResponse(response) {
  const text = await response.text();
  let data = {};

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text || "Request failed." };
  }

  if (!response.ok) {
    throw new Error(
      data.message || data.error || `Request failed (${response.status})`
    );
  }

  return data;
}

function getArray(data, key) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  return [];
}

function normalizeProject(project) {
  return {
    ...project,
    id: project.id,
    name: project.project_name || project.name || "",
    description:
      project.description || "Certificate records for student programs",
    status: project.status || "Active",
    createdISO: project.created_at || project.createdISO || null,
    updatedISO: project.updated_at || project.updatedAt || null,
    created: formatDate(project.created_at || project.createdISO),
    updated: formatDate(project.updated_at || project.updatedAt),
    certificates: Number(project.certificates || 0),
    students: Number(project.students || 0),
    sheets: Array.isArray(project.sheets)
      ? project.sheets.map(normalizeSheet)
      : [],
  };
}

function normalizeSheet(sheet) {
  return {
    ...sheet,
    id: sheet.id,
    name: sheet.sheet_name || sheet.name || "",
    certificates: Number(sheet.certificates || 0),
    processed: Number(sheet.processed || 0),
    duplicates: Number(sheet.duplicates || 0),
    pending: Number(sheet.pending || 0),
    status: sheet.status || "Active",
    updatedAt: sheet.updated_at || sheet.updatedAt || null,
  };
}

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All Status");
  const [date, setDate] = useState("All Dates");
  const [sort, setSort] = useState("Latest");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [view, setView] = useState("projects");
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [selectedSheetId, setSelectedSheetId] = useState(null);
  const [sheetLoading, setSheetLoading] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [showSheetModal, setShowSheetModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [sheetToDelete, setSheetToDelete] = useState(null);

  const emptyForm = {
    name: "",
  };

  const [formData, setFormData] = useState(emptyForm);
  const [sheetName, setSheetName] = useState("");
  const [editingProject, setEditingProject] = useState(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const selectedProject = useMemo(
    () =>
      projects.find(
        (project) => String(project.id) === String(selectedProjectId)
      ) || null,
    [projects, selectedProjectId]
  );

  const selectedSheet = useMemo(
    () =>
      selectedProject?.sheets?.find(
        (sheet) => String(sheet.id) === String(selectedSheetId)
      ) || null,
    [selectedProject, selectedSheetId]
  );

  const enrichSheetCounts = async (sheets) => {
    return Promise.all(
      sheets.map(async (sheet) => {
        try {
          const response = await fetch(
            `${API}/api/sheets/${sheet.id}/certificates`,
            {
              headers: {
                Authorization: `Bearer ${getToken()}`,
              },
            }
          );

          const data = await readResponse(response);
          const certificates = getArray(data, "certificates");

          return {
            ...sheet,
            certificates: certificates.length,
          };
        } catch {
          return sheet;
        }
      })
    );
  };

  const loadProjects = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API}/api/projects`, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      const data = await readResponse(response);
      const projectRows = getArray(data, "projects").map(normalizeProject);

      const enriched = await Promise.all(
        projectRows.map(async (project) => {
          try {
            const response = await fetch(
              `${API}/api/projects/${project.id}/sheets`,
              {
                headers: {
                  Authorization: `Bearer ${getToken()}`,
                },
              }
            );

            const data = await readResponse(response);
            const sheets = getArray(data, "sheets").map(normalizeSheet);
            const enrichedSheets = await enrichSheetCounts(sheets);

            return {
              ...project,
              sheets: enrichedSheets,
              certificates: enrichedSheets.reduce(
                (sum, sheet) => sum + Number(sheet.certificates || 0),
                0
              ),
            };
          } catch {
            return project;
          }
        })
      );

      setProjects(enriched);
    } catch (err) {
      setProjects([]);
      setError(err.message || "Unable to load projects.");
    } finally {
      setLoading(false);
    }
  };

  const loadSheets = async (projectId) => {
    setSheetLoading(true);
    setFormError("");

    try {
      const response = await fetch(
        `${API}/api/projects/${projectId}/sheets`,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      );

      const data = await readResponse(response);
      const sheets = getArray(data, "sheets").map(normalizeSheet);
      const enrichedSheets = await enrichSheetCounts(sheets);

      setProjects((current) =>
        current.map((project) =>
          String(project.id) === String(projectId)
            ? {
                ...project,
                sheets: enrichedSheets,
                certificates: enrichedSheets.reduce(
                  (sum, sheet) => sum + Number(sheet.certificates || 0),
                  0
                ),
              }
            : project
        )
      );
    } catch (err) {
      setFormError(err.message || "Unable to load certificate sheets.");
    } finally {
      setSheetLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const filteredProjects = useMemo(() => {
    let result = [...projects];

    const keyword = search.trim().toLowerCase();

    if (keyword) {
      result = result.filter(
        (project) =>
          project.name.toLowerCase().includes(keyword) ||
          project.description.toLowerCase().includes(keyword)
      );
    }

    if (status !== "All Status") {
      result = result.filter((project) => project.status === status);
    }

    if (date !== "All Dates") {
      const now = new Date();

      result = result.filter((project) => {
        if (!project.createdISO) return false;

        const projectDate = new Date(project.createdISO);
        if (Number.isNaN(projectDate.getTime())) return false;

        if (date === "Today") {
          return projectDate.toDateString() === now.toDateString();
        }

        if (date === "This Month") {
          return (
            projectDate.getMonth() === now.getMonth() &&
            projectDate.getFullYear() === now.getFullYear()
          );
        }

        if (date === "This Year") {
          return projectDate.getFullYear() === now.getFullYear();
        }

        return true;
      });
    }

    if (sort === "Latest") {
      result.sort(
        (a, b) =>
          new Date(b.createdISO || 0) - new Date(a.createdISO || 0)
      );
    }

    if (sort === "Oldest") {
      result.sort(
        (a, b) =>
          new Date(a.createdISO || 0) - new Date(b.createdISO || 0)
      );
    }

    if (sort === "A-Z") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    if (sort === "Z-A") {
      result.sort((a, b) => b.name.localeCompare(a.name));
    }

    return result;
  }, [projects, search, status, date, sort]);

  const totalProjects = projects.length;

  const totalCertificates = projects.reduce(
    (sum, project) =>
      sum +
      (project.sheets || []).reduce(
        (sheetSum, sheet) => sheetSum + Number(sheet.certificates || 0),
        0
      ),
    0
  );

  // Backend does not provide a student count endpoint.
  // Do not invent student numbers.
  const totalStudents = null;

  const completedProjects = projects.filter(
    (project) => project.status === "Completed"
  ).length;

  const projectStats = (project) => {
    const sheets = project.sheets || [];

    return {
      sheets: sheets.length,
      certificates: sheets.reduce(
        (sum, sheet) => sum + Number(sheet.certificates || 0),
        0
      ),
    };
  };

  const openCreateModal = () => {
    setEditingProject(null);
    setFormData(emptyForm);
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (project) => {
    setEditingProject(project);
    setFormData({
      name: project.name,
    });
    setFormError("");
    setShowModal(true);
  };

  const handleInputChange = (event) => {
    setFormData((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const saveProject = async (event) => {
    event.preventDefault();

    const projectName = formData.name.trim();

    if (!projectName) {
      setFormError("Project name is required.");
      return;
    }

    setSaving(true);
    setFormError("");

    try {
      const editing = Boolean(editingProject);

      const response = await fetch(
        editing
          ? `${API}/api/projects/${editingProject.id}`
          : `${API}/api/projects`,
        {
          method: editing ? "PUT" : "POST",
          headers: authHeaders(),
          body: JSON.stringify({
            project_name: projectName,
            description: editingProject?.description || "Certificate records for student programs",
          }),
        }
      );

      await readResponse(response);
      await loadProjects();

      setShowModal(false);
      setEditingProject(null);
      setFormData(emptyForm);
    } catch (err) {
      setFormError(err.message || "Unable to save project.");
    } finally {
      setSaving(false);
    }
  };

  const askDelete = (project) => {
    setProjectToDelete(project);
    setFormError("");
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!projectToDelete) return;

    setDeleting(true);
    setFormError("");

    try {
      const response = await fetch(
        `${API}/api/projects/${projectToDelete.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      );

      await readResponse(response);

      setProjects((current) =>
        current.filter(
          (project) =>
            String(project.id) !== String(projectToDelete.id)
        )
      );

      if (String(selectedProjectId) === String(projectToDelete.id)) {
        setView("projects");
        setSelectedProjectId(null);
        setSelectedSheetId(null);
      }

      setProjectToDelete(null);
      setShowDeleteModal(false);
    } catch (err) {
      setFormError(err.message || "Unable to delete project.");
    } finally {
      setDeleting(false);
    }
  };

  const openProject = async (project) => {
    setSelectedProjectId(project.id);
    setSelectedSheetId(null);
    setView("project");
    setFormError("");

    await loadSheets(project.id);
  };

  const openSheet = async (sheet) => {
    setSelectedSheetId(sheet.id);
    setView("sheet");
    setFormError("");

    if (selectedProjectId) {
      await loadSheets(selectedProjectId);
    }
  };

  const goToProjects = () => {
    setView("projects");
    setSelectedProjectId(null);
    setSelectedSheetId(null);
    setFormError("");
  };

  const goToProject = () => {
    setView("project");
    setSelectedSheetId(null);
    setFormError("");
  };

  const openCreateSheetModal = () => {
    setSheetName("");
    setFormError("");
    setShowSheetModal(true);
  };

  const saveSheet = async (event) => {
    event.preventDefault();

    const name = sheetName.trim();

    if (!name || !selectedProject) {
      setFormError("Certificate sheet name is required.");
      return;
    }

    const userId = getUserId();

    if (!Number.isInteger(userId) || userId <= 0) {
      setFormError("User session is missing. Please log in again.");
      return;
    }

    setSaving(true);
    setFormError("");

    try {
      const response = await fetch(
        `${API}/api/projects/${selectedProject.id}/sheets`,
        {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify({
            sheet_name: name,
            created_by: userId,
          }),
        }
      );

      await readResponse(response);
      await loadSheets(selectedProject.id);

      setShowSheetModal(false);
      setSheetName("");
    } catch (err) {
      setFormError(err.message || "Unable to create certificate sheet.");
    } finally {
      setSaving(false);
    }
  };

  const askDeleteSheet = (sheet) => {
    setSheetToDelete(sheet);
    setFormError("");
  };

  const confirmDeleteSheet = async () => {
    if (!sheetToDelete || !selectedProject) return;

    setDeleting(true);
    setFormError("");

    try {
      const response = await fetch(
        `${API}/api/sheets/${sheetToDelete.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      );

      await readResponse(response);
      await loadSheets(selectedProject.id);
      setSheetToDelete(null);
    } catch (err) {
      setFormError(err.message || "Unable to delete certificate sheet.");
    } finally {
      setDeleting(false);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setStatus("All Status");
    setDate("All Dates");
    setSort("Latest");
  };

  const navigateToUpload = () => {
    if (!selectedProject || !selectedSheet) return;

    window.location.assign(
      `/upload-certificates?projectId=${encodeURIComponent(
        selectedProject.id
      )}&sheetId=${encodeURIComponent(selectedSheet.id)}`
    );
  };

  const navigateToUploadLinks = () => {
    if (!selectedProject || !selectedSheet) return;

    window.location.assign(
      `/upload-links?projectId=${encodeURIComponent(
        selectedProject.id
      )}&sheetId=${encodeURIComponent(selectedSheet.id)}`
    );
  };

  return (
    <div className="akshara-layout">
      <Sidebar />

      <div className="main-area">
        <header className="top-header">
          <div className="top-header-left">
            <div className="header-label">ADMINISTRATOR</div>
            <h2>
              {view === "projects"
                ? "Projects"
                : view === "project"
                ? selectedProject?.name || "Project"
                : selectedSheet?.name || "Certificate Sheet"}
            </h2>
            <p>Organize and manage your certificate projects.</p>
          </div>
        </header>

        <main className="projects-content">
          {view === "projects" && (
            <>
              <div className="projects-header">
                <div>
                  <div className="page-eyebrow">PROJECT MANAGEMENT</div>
                  <h1>Projects</h1>
                  <p>Organize and manage certificate data by project.</p>
                </div>

                <button
                  className="create-project-btn"
                  onClick={openCreateModal}
                  type="button"
                >
                  <span>＋</span>
                  Create Project
                </button>
              </div>

              {error && (
                <div className="projects-error">
                  <span>{error}</span>
                  <button type="button" onClick={loadProjects}>
                    Retry
                  </button>
                </div>
              )}

              {projects.length > 0 && (
                <div className="project-summary">
                  <div className="summary-card">
                    <div className="summary-icon blue">▣</div>
                    <div>
                      <span>Total Projects</span>
                      <strong>{totalProjects}</strong>
                      <small>Projects created</small>
                    </div>
                  </div>

                  <div className="summary-card">
                    <div className="summary-icon gold">▤</div>
                    <div>
                      <span>Total Certificates</span>
                      <strong>{totalCertificates}</strong>
                      <small>Certificates uploaded</small>
                    </div>
                  </div>

                  <div className="summary-card">
                    <div className="summary-icon green">✓</div>
                    <div>
                      <span>Total Students</span>
                      <strong>{totalStudents ?? "—"}</strong>
                      <small>Not available from current API</small>
                    </div>
                  </div>

                  <div className="summary-card">
                    <div className="summary-icon orange">◷</div>
                    <div>
                      <span>Completed</span>
                      <strong>{completedProjects}</strong>
                      <small>Projects completed</small>
                    </div>
                  </div>
                </div>
              )}

              <div className="project-filters">
                <div className="search-box">
                  <span className="search-icon">⌕</span>
                  <input
                    type="text"
                    placeholder="Search Projects..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </div>

                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                >
                  <option>All Status</option>
                  <option>Completed</option>
                  <option>In Progress</option>
                  <option>Pending</option>
                  <option>Active</option>
                </select>

                <select
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                >
                  <option>All Dates</option>
                  <option>Today</option>
                  <option>This Month</option>
                  <option>This Year</option>
                </select>

                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                >
                  <option>Latest</option>
                  <option>Oldest</option>
                  <option>A-Z</option>
                  <option>Z-A</option>
                </select>
              </div>

              {loading ? (
                <div className="empty-state">
                  <div className="empty-icon">◌</div>
                  <div>
                    <div className="empty-eyebrow">PROJECT WORKSPACE</div>
                    <h2>Loading projects...</h2>
                    <p>Fetching projects from the certificate management system.</p>
                  </div>
                </div>
              ) : projects.length === 0 ? (
                <EmptyState onCreate={openCreateModal} />
              ) : filteredProjects.length === 0 ? (
                <div className="no-results">
                  <div className="no-results-icon">⌕</div>
                  <h3>No matching projects</h3>
                  <p>Try changing your search or filters.</p>
                  <button type="button" onClick={clearFilters}>
                    Clear Filters
                  </button>
                </div>
              ) : (
                <div className="projects-grid">
                  {filteredProjects.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      onOpen={openProject}
                      onEdit={openEditModal}
                      onDelete={askDelete}
                    />
                  ))}
                </div>
              )}
            </>
          )}

          {view === "project" && selectedProject && (
            <ProjectDetails
              project={selectedProject}
              stats={projectStats(selectedProject)}
              loading={sheetLoading}
              onBack={goToProjects}
              onAddSheet={openCreateSheetModal}
              onOpenSheet={openSheet}
              onDeleteSheet={askDeleteSheet}
            />
          )}

          {view === "sheet" && selectedProject && selectedSheet && (
            <SheetDetails
              project={selectedProject}
              sheet={selectedSheet}
              onBack={goToProject}
              onUpload={navigateToUpload}
              onUploadLinks={navigateToUploadLinks}
            />
          )}
        </main>
      </div>

      {formError && (
        <div className="projects-form-error" role="alert">
          {formError}
        </div>
      )}

      {showModal && (
        <div
          className="modal-overlay"
          onClick={() => !saving && setShowModal(false)}
        >
          <div className="create-modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div className="modal-label">PROJECT</div>
                <h2>{editingProject ? "Edit Project" : "Create Project"}</h2>
                <p className="modal-subtitle">
                  {editingProject
                    ? "Update project information."
                    : "Set up a new certificate project."}
                </p>
              </div>

              <button
                className="close-btn"
                type="button"
                onClick={() => !saving && setShowModal(false)}
                disabled={saving}
              >
                ×
              </button>
            </div>

            <form onSubmit={saveProject}>
              <label>
                Project Name <span>*</span>
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g. Faculty Development Program 2026"
                required
                autoFocus
              />

              {formError && <p className="modal-error-text">{formError}</p>}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="modal-create-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingProject
                    ? "Save Changes"
                    : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showSheetModal && (
        <div
          className="modal-overlay"
          onClick={() => !saving && setShowSheetModal(false)}
        >
          <div className="create-modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div className="modal-label">CERTIFICATE SHEET</div>
                <h2>Add Certificate Sheet</h2>
                <p className="modal-subtitle">
                  Add a certificate dataset inside this project.
                </p>
              </div>

              <button
                className="close-btn"
                type="button"
                onClick={() => !saving && setShowSheetModal(false)}
                disabled={saving}
              >
                ×
              </button>
            </div>

            <form onSubmit={saveSheet}>
              <label>
                Certificate Sheet Name <span>*</span>
              </label>

              <input
                type="text"
                value={sheetName}
                onChange={(event) => setSheetName(event.target.value)}
                placeholder="e.g. AWS Workshop"
                required
                autoFocus
              />

              {formError && <p className="modal-error-text">{formError}</p>}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowSheetModal(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="modal-create-btn"
                  disabled={saving}
                >
                  {saving ? "Creating..." : "Create Sheet"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div
          className="modal-overlay"
          onClick={() => !deleting && setShowDeleteModal(false)}
        >
          <div className="delete-modal" onClick={(event) => event.stopPropagation()}>
            <div className="delete-icon">!</div>
            <h2>Delete Project?</h2>
            <p>
              Are you sure you want to delete
              <strong> {projectToDelete?.name}</strong>?
            </p>
            <p className="warning-text">This action cannot be undone.</p>

            {formError && <p className="modal-error-text">{formError}</p>}

            <div className="modal-actions">
              <button
                className="cancel-btn"
                type="button"
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                className="delete-confirm-btn"
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete Project"}
              </button>
            </div>
          </div>
        </div>
      )}

      {sheetToDelete && (
        <div
          className="modal-overlay"
          onClick={() => !deleting && setSheetToDelete(null)}
        >
          <div className="delete-modal" onClick={(event) => event.stopPropagation()}>
            <div className="delete-icon">!</div>
            <h2>Delete Certificate Sheet?</h2>
            <p>
              Are you sure you want to delete
              <strong> {sheetToDelete.name}</strong>?
            </p>
            <p className="warning-text">This action cannot be undone.</p>

            {formError && <p className="modal-error-text">{formError}</p>}

            <div className="modal-actions">
              <button
                className="cancel-btn"
                type="button"
                onClick={() => setSheetToDelete(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                className="delete-confirm-btn"
                type="button"
                onClick={confirmDeleteSheet}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete Sheet"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ProjectCard({ project, onOpen, onEdit, onDelete }) {
  const sheets = project.sheets || [];
  const certificates = sheets.reduce(
    (sum, sheet) => sum + Number(sheet.certificates || 0),
    0
  );

  const statusClass = String(project.status || "Active")
    .toLowerCase()
    .replace(/\s+/g, "-");

  return (
    <div className="project-card">
      <div className="card-top">
        <div className="folder-icon">📁</div>

        <span className={`status-badge ${statusClass}`}>
          {project.status}
        </span>

        <button
          className="more-btn"
          type="button"
          onClick={() => onEdit(project)}
          aria-label={`Edit ${project.name}`}
        >
          ⋮
        </button>
      </div>

      <h2>{project.name}</h2>

      <p className="project-description">{project.description}</p>

      <div className="project-stats">
        <div className="stat">
          <span className="stat-icon">▤</span>
          <div>
            <small>Certificates</small>
            <strong>{certificates}</strong>
          </div>
        </div>

        <div className="stat">
          <span className="stat-icon">▣</span>
          <div>
            <small>Sheets</small>
            <strong>{sheets.length}</strong>
          </div>
        </div>
      </div>

      <div className="project-dates">
        <span>Created: {project.created}</span>
        <span>Updated: {project.updated}</span>
      </div>

      <div className="project-actions">
        <button type="button" onClick={() => onOpen(project)}>
          <span>□</span>
          Open
        </button>

        <button
          type="button"
          onClick={() => onOpen(project)}
        >
          <span>▤</span>
          Sheets
        </button>

        <button
          type="button"
          onClick={() => onOpen(project)}
        >
          <span>⇧</span>
          Upload
        </button>

        <button
          type="button"
          onClick={() => onOpen(project)}
        >
          <span>▣</span>
          Data
        </button>

        <button type="button" onClick={() => onEdit(project)}>
          <span>✎</span>
          Edit
        </button>
      </div>

      <button
        className="delete-project-btn"
        type="button"
        onClick={() => onDelete(project)}
      >
        Delete Project
      </button>
    </div>
  );
}

function EmptyState({ onCreate }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">📁</div>

      <div>
        <div className="empty-eyebrow">PROJECT WORKSPACE</div>
        <h2>No projects yet</h2>
        <p>Create your first project to start organizing certificate data.</p>
      </div>

      <button
        className="empty-create-btn"
        type="button"
        onClick={onCreate}
      >
        ＋ Create Project
      </button>
    </div>
  );
}

function ProjectDetails({
  project,
  stats,
  loading,
  onBack,
  onAddSheet,
  onOpenSheet,
  onDeleteSheet,
}) {
  const sheets = project.sheets || [];

  return (
    <div className="project-detail-view">
      <button className="detail-back-btn" type="button" onClick={onBack}>
        ← Back to Projects
      </button>

      <div className="projects-header">
        <div>
          <div className="page-eyebrow">PROJECT</div>
          <h1>{project.name}</h1>
          <p>{project.description}</p>
        </div>

        <button
          className="create-project-btn"
          type="button"
          onClick={onAddSheet}
        >
          <span>＋</span>
          Add Certificate Sheet
        </button>
      </div>

      <div className="project-summary">
        <div className="summary-card">
          <div className="summary-icon blue">▤</div>
          <div>
            <span>Certificate Sheets</span>
            <strong>{stats.sheets}</strong>
            <small>Datasets in project</small>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon gold">▣</div>
          <div>
            <span>Total Certificates</span>
            <strong>{stats.certificates}</strong>
            <small>Across this project</small>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon green">✓</div>
          <div>
            <span>Project Status</span>
            <strong>{project.status}</strong>
            <small>Current backend status</small>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon orange">◷</div>
          <div>
            <span>Last Updated</span>
            <strong className="date-value">{project.updated}</strong>
            <small>Backend project update</small>
          </div>
        </div>
      </div>

      <div className="sheet-section-header">
        <div>
          <div className="page-eyebrow">CERTIFICATE DATASETS</div>
          <h2>Certificate Sheets</h2>
          <p>Each sheet is an independent certificate dataset inside this project.</p>
        </div>

        <span className="sheet-count-badge">{sheets.length} Sheets</span>
      </div>

      {loading ? (
        <div className="empty-state">
          <div className="empty-icon">◌</div>
          <div>
            <div className="empty-eyebrow">CERTIFICATE DATASETS</div>
            <h2>Loading certificate sheets...</h2>
            <p>Fetching sheets from the backend.</p>
          </div>
        </div>
      ) : sheets.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">▤</div>
          <div>
            <div className="empty-eyebrow">CERTIFICATE DATASETS</div>
            <h2>No certificate sheets yet</h2>
            <p>Add your first sheet to organize certificates for this project.</p>
          </div>

          <button
            className="empty-create-btn"
            type="button"
            onClick={onAddSheet}
          >
            ＋ Add Certificate Sheet
          </button>
        </div>
      ) : (
        <div className="sheet-grid">
          {sheets.map((sheet) => (
            <div className="sheet-card" key={sheet.id}>
              <div className="sheet-card-top">
                <div className="folder-icon">▤</div>
                <span className="status-badge active">{sheet.status}</span>
              </div>

              <h3>{sheet.name}</h3>

              <div className="sheet-card-count">
                <strong>{sheet.certificates}</strong>
                <span>Certificates</span>
              </div>

              <div className="sheet-card-meta">
                <span>Updated: {formatDate(sheet.updatedAt)}</span>
                <span>{sheet.processed} processed</span>
              </div>

              <div className="sheet-card-actions">
                <button
                  type="button"
                  className="sheet-delete-btn"
                  onClick={() => onDeleteSheet(sheet)}
                >
                  Delete
                </button>

                <button
                  type="button"
                  className="sheet-open-btn"
                  onClick={() => onOpenSheet(sheet)}
                >
                  Open →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SheetDetails({ project, sheet, onBack, onUpload, onUploadLinks }) {
  return (
    <div className="sheet-detail-view">
      <button className="detail-back-btn" type="button" onClick={onBack}>
        ← Back to Project
      </button>

      <div className="projects-header">
        <div>
          <div className="page-eyebrow">CERTIFICATE SHEET</div>
          <h1>{sheet.name}</h1>
          <p>
            {project.name} / {sheet.name}
          </p>
        </div>

        <button
          className="create-project-btn"
          type="button"
          onClick={onUpload}
        >
          <span>⇧</span>
          Upload Certificates
        </button>
      </div>

      <div className="project-summary">
        <div className="summary-card">
          <div className="summary-icon blue">▣</div>
          <div>
            <span>Total Certificates</span>
            <strong>{sheet.certificates}</strong>
            <small>Certificates uploaded</small>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon green">✓</div>
          <div>
            <span>Successfully Processed</span>
            <strong>{sheet.processed || 0}</strong>
            <small>Backend processing status</small>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon gold">!</div>
          <div>
            <span>Duplicate Warnings</span>
            <strong>{sheet.duplicates || "—"}</strong>
            <small>Only when supplied by backend</small>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon orange">◷</div>
          <div>
            <span>Pending Review</span>
            <strong>{sheet.pending || "—"}</strong>
            <small>Only when supplied by backend</small>
          </div>
        </div>
      </div>

      <div className="sheet-processing-panel">
        <div>
          <div className="page-eyebrow">DATA PROCESSING</div>
          <h2>Certificate processing workspace</h2>
          <p>
            Upload certificates to this sheet. OCR and Gemini AI extraction are
            handled by the backend processing workflow.
          </p>
        </div>
      </div>

      <div className="sheet-section-header">
        <div>
          <div className="page-eyebrow">SHEET ACTIONS</div>
          <h2>Manage this dataset</h2>
          <p>Choose an operation for this certificate sheet.</p>
        </div>
      </div>

      <div className="sheet-action-grid">
        <ActionCard
          icon="⇧"
          title="Upload Certificates"
          description="Add single or bulk certificate files."
          button="Upload Certificates"
          primary
          onClick={onUpload}
        />

        <ActionCard
          icon="▤"
          title="View Extracted Data"
          description="Review structured certificate information from this sheet."
          button="View Extracted Data"
          onClick={() =>
            window.location.assign(
              `/certificate-records?projectId=${encodeURIComponent(
                project.id
              )}&sheetId=${encodeURIComponent(sheet.id)}`
            )
          }
        />

        <ActionCard
          icon="▣"
          title="Download Excel"
          description="Open certificate records for this sheet and export the dataset."
          button="Download Excel"
          onClick={() =>
            window.location.assign(
              `/certificate-records?projectId=${encodeURIComponent(
                project.id
              )}&sheetId=${encodeURIComponent(sheet.id)}&export=excel`
            )
          }
        />

        <ActionCard
          icon="🔗"
          title="Upload Links"
          description="Create and manage public upload links for this certificate sheet."
          button="Manage Upload Links"
          onClick={onUploadLinks}
        />
      </div>
    </div>
  );
}

function ActionCard({ icon, title, description, button, primary, onClick }) {
  return (
    <article className="sheet-action-card">
      <div className="sheet-action-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>

      <button
        type="button"
        className={primary ? "modal-create-btn" : "sheet-action-btn"}
        onClick={onClick}
      >
        {button}
      </button>
    </article>
  );
}

export default ProjectsPage;
