import React, { useEffect, useMemo, useState } from "react";
import "./ProjectsPage.css";

const STORAGE_KEY = "akshara_nidhi_projects";

const createSheet = (name, certificates = 0, processed = 0, duplicates = 0, pending = 0) => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  name,
  certificates,
  processed,
  duplicates,
  pending,
  status: "Active",
  updatedAt: "Just now",
});

const createProject = (name, sheets = [], status = "Active") => {
  const now = new Date();

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    description: "Certificate records for student programs",
    status,
    createdISO: now.toISOString(),
    updatedAt: "Just now",
    sheets,
  };
};

const DEMO_PROJECTS = [
  {
    id: "demo-first-year",
    name: "First Year Student Programs",
    description: "Certificate records for first year students",
    status: "Active",
    createdISO: "2026-08-08T09:00:00.000Z",
    updatedAt: "08 Aug 2026",
    sheets: [
      { id: "aws-workshop", name: "AWS Workshop", certificates: 25, processed: 23, duplicates: 1, pending: 1, status: "Active", updatedAt: "08 Aug 2026" },
      { id: "python-workshop", name: "Python Workshop", certificates: 30, processed: 30, duplicates: 0, pending: 0, status: "Active", updatedAt: "08 Aug 2026" },
      { id: "cloud-training", name: "Cloud Computing Training", certificates: 41, processed: 38, duplicates: 1, pending: 2, status: "Active", updatedAt: "07 Aug 2026" },
      { id: "technical-workshop", name: "Technical Workshop", certificates: 30, processed: 29, duplicates: 0, pending: 1, status: "Active", updatedAt: "07 Aug 2026" },
    ],
  },
  {
    id: "demo-faculty",
    name: "Faculty Development Program",
    description: "Certificate records for faculty training and development",
    status: "Active",
    createdISO: "2026-08-06T09:00:00.000Z",
    updatedAt: "06 Aug 2026",
    sheets: [
      { id: "ai-fdp", name: "AI & Machine Learning FDP", certificates: 36, processed: 34, duplicates: 1, pending: 1, status: "Active", updatedAt: "06 Aug 2026" },
      { id: "cloud-fdp", name: "Cloud Computing FDP", certificates: 28, processed: 28, duplicates: 0, pending: 0, status: "Active", updatedAt: "05 Aug 2026" },
    ],
  },
  {
    id: "demo-internship",
    name: "Summer Internship 2026",
    description: "Internship completion certificate records",
    status: "In Progress",
    createdISO: "2026-08-02T09:00:00.000Z",
    updatedAt: "05 Aug 2026",
    sheets: [
      { id: "internship-completion", name: "Internship Completion", certificates: 22, processed: 19, duplicates: 1, pending: 2, status: "Active", updatedAt: "05 Aug 2026" },
    ],
  },
];

const handleNavigation = (label) => {
  if (label === "Dashboard") {
    window.location.href = "/";
  }
};

const navigationItems = [
  { icon: "▦", label: "Dashboard" },
  { icon: "▣", label: "Projects", active: true },
  { icon: "⇧", label: "Upload Certificates" },
  { icon: "▤", label: "Certificate Records" },
  { icon: "▥", label: "Reports" },
  { icon: "⚙", label: "Settings" },
];

function readStoredProjects() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return DEMO_PROJECTS;
    }

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return DEMO_PROJECTS;
    }

    return parsed.map(normalizeProject);
  } catch {
    return DEMO_PROJECTS;
  }
}

function normalizeProject(project) {
  return {
    ...project,
    description:
      project.description ||
      "Certificate records for student programs",
    status: project.status || "Active",
    sheets: Array.isArray(project.sheets)
      ? project.sheets.map((sheet) => ({
          ...sheet,
          certificates: Number(sheet.certificates || 0),
          processed: Number(sheet.processed || 0),
          duplicates: Number(sheet.duplicates || 0),
          pending: Number(sheet.pending || 0),
          status: sheet.status || "Active",
          updatedAt: sheet.updatedAt || "Just now",
        }))
      : [],
  };
}

function ProjectsPage() {
  const [projects, setProjects] = useState(readStoredProjects);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("All Dates");

  const [view, setView] = useState("projects");
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [selectedSheetId, setSelectedSheetId] = useState(null);

  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showSheetModal, setShowSheetModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(null);

  const [projectTitle, setProjectTitle] = useState("");
  const [sheetName, setSheetName] = useState("");
  const [editingProject, setEditingProject] = useState(null);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [sheetToDelete, setSheetToDelete] = useState(null);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  }, [projects]);

  const selectedProject = useMemo(
    () => projects.find((project) => project.id === selectedProjectId) || null,
    [projects, selectedProjectId]
  );

  const selectedSheet = useMemo(
    () =>
      selectedProject?.sheets?.find(
        (sheet) => sheet.id === selectedSheetId
      ) || null,
    [selectedProject, selectedSheetId]
  );

  const filteredProjects = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return [...projects]
      .filter((project) => {
        if (!keyword) return true;

        return (
          project.name.toLowerCase().includes(keyword) ||
          project.description.toLowerCase().includes(keyword)
        );
      })
      .filter((project) => {
        if (dateFilter === "All Dates") return true;

        const created = new Date(project.createdISO);
        const now = new Date();

        if (dateFilter === "Today") {
          return created.toDateString() === now.toDateString();
        }

        if (dateFilter === "This Month") {
          return (
            created.getMonth() === now.getMonth() &&
            created.getFullYear() === now.getFullYear()
          );
        }

        return created.getFullYear() === now.getFullYear();
      })
      .sort(
        (a, b) =>
          new Date(b.createdISO || 0) - new Date(a.createdISO || 0)
      );
  }, [projects, search, dateFilter]);

  const projectStats = (project) => {
    const sheets = project.sheets || [];

    return {
      sheets: sheets.length,
      certificates: sheets.reduce(
        (sum, sheet) => sum + Number(sheet.certificates || 0),
        0
      ),
      processed: sheets.reduce(
        (sum, sheet) => sum + Number(sheet.processed || 0),
        0
      ),
      duplicates: sheets.reduce(
        (sum, sheet) => sum + Number(sheet.duplicates || 0),
        0
      ),
      pending: sheets.reduce(
        (sum, sheet) => sum + Number(sheet.pending || 0),
        0
      ),
    };
  };

  const openProject = (project) => {
    setSelectedProjectId(project.id);
    setSelectedSheetId(null);
    setView("project");
    setShowMoreMenu(null);
  };

  const openSheet = (sheet) => {
    setSelectedSheetId(sheet.id);
    setView("sheet");
  };

  const goToProjects = () => {
    setView("projects");
    setSelectedProjectId(null);
    setSelectedSheetId(null);
  };

  const goToProject = () => {
    setView("project");
    setSelectedSheetId(null);
  };

  const navigateToUpload = () => {
    // Keep this simple so it can be replaced by the project's existing router later.
    window.location.assign("/upload-certificates");
  };

  const openCreateProject = () => {
    setEditingProject(null);
    setProjectTitle("");
    setFormError("");
    setShowProjectModal(true);
  };

  const openEditProject = (project) => {
    setEditingProject(project);
    setProjectTitle(project.name);
    setFormError("");
    setShowMoreMenu(null);
    setShowProjectModal(true);
  };

  const saveProject = (event) => {
    event.preventDefault();

    const trimmedTitle = projectTitle.trim();

    if (!trimmedTitle) {
      setFormError("Please enter a project title.");
      return;
    }

    const duplicateProject = projects.some(
      (project) =>
        project.name.trim().toLowerCase() === trimmedTitle.toLowerCase() &&
        project.id !== editingProject?.id
    );

    if (duplicateProject) {
      setFormError("A project with this name already exists. Please choose a different name.");
      return;
    }

    if (editingProject) {
      setProjects((current) =>
        current.map((project) =>
          project.id === editingProject.id
            ? {
                ...project,
                name: trimmedTitle,
                updatedAt: "Just now",
              }
            : project
        )
      );
    } else {
      const project = createProject(trimmedTitle);
      setProjects((current) => [project, ...current]);
    }

    setShowProjectModal(false);
    setEditingProject(null);
    setProjectTitle("");
    setFormError("");
  };

  const openCreateSheet = () => {
    setSheetName("");
    setFormError("");
    setShowSheetModal(true);
  };

  const saveSheet = (event) => {
    event.preventDefault();

    const trimmedName = sheetName.trim();

    if (!trimmedName || !selectedProject) {
      setFormError("Please enter a certificate sheet name.");
      return;
    }

    const duplicateSheet = (selectedProject.sheets || []).some(
      (sheet) => sheet.name.trim().toLowerCase() === trimmedName.toLowerCase()
    );

    if (duplicateSheet) {
      setFormError(
        "A sheet with this name already exists in this project. Please choose a different name."
      );
      return;
    }

    const sheet = createSheet(trimmedName);

    setProjects((current) =>
      current.map((project) =>
        project.id === selectedProject.id
          ? {
              ...project,
              updatedAt: "Just now",
              sheets: [...(project.sheets || []), sheet],
            }
          : project
      )
    );

    setShowSheetModal(false);
    setSheetName("");
    setFormError("");
  };

  const askDeleteProject = (project) => {
    setProjectToDelete(project);
    setShowMoreMenu(null);
    setShowDeleteModal(true);
  };

  const confirmDeleteProject = () => {
    if (!projectToDelete) return;

    setProjects((current) =>
      current.filter((project) => project.id !== projectToDelete.id)
    );

    if (selectedProjectId === projectToDelete.id) {
      goToProjects();
    }

    setProjectToDelete(null);
    setShowDeleteModal(false);
  };

  const askDeleteSheet = (sheet) => {
    setSheetToDelete(sheet);
  };

  const confirmDeleteSheet = () => {
    if (!sheetToDelete || !selectedProject) return;

    setProjects((current) =>
      current.map((project) =>
        project.id === selectedProject.id
          ? {
              ...project,
              updatedAt: "Just now",
              sheets: (project.sheets || []).filter(
                (sheet) => sheet.id !== sheetToDelete.id
              ),
            }
          : project
      )
    );

    setSheetToDelete(null);
  };

  const totalCertificates = projects.reduce(
    (sum, project) => sum + projectStats(project).certificates,
    0
  );

  const totalSheets = projects.reduce(
    (sum, project) => sum + projectStats(project).sheets,
    0
  );

  return (
    <div className="akshara-layout">
      {/* LEFT SIDEBAR — intentionally unchanged */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-logo">▤</div>

          <div className="brand-text">
            <strong>Akshara Nidhi</strong>
            <span>Certificate Intelligence</span>
          </div>
        </div>

        <div className="sidebar-section-title">ADMIN PANEL</div>

        <nav className="sidebar-nav">
          {navigationItems.map((item) => (
            <button
              key={item.label}
              className={`sidebar-nav-item ${item.active ? "active" : ""}`}
              type="button"
              onClick={() => handleNavigation(item.label)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="ai-ready-card">
            <div className="ai-ready-icon">✓</div>

            <div>
              <strong>AI Extraction Ready</strong>
              <span>
                Certificates will be processed automatically after upload.
              </span>
            </div>
          </div>

          <button className="logout-button" type="button">
            <span>⇥</span>
            Logout
          </button>
        </div>
      </aside>

      {/* RIGHT CONTENT AREA */}
      <div className="main-area">
        <main className="projects-page-content">
          {view === "projects" && (
            <ProjectsView
              projects={filteredProjects}
              search={search}
              setSearch={setSearch}
              dateFilter={dateFilter}
              setDateFilter={setDateFilter}
              totalCertificates={totalCertificates}
              totalSheets={totalSheets}
              onCreate={openCreateProject}
              onOpenProject={openProject}
              onEditProject={openEditProject}
              onDeleteProject={askDeleteProject}
              showMoreMenu={showMoreMenu}
              setShowMoreMenu={setShowMoreMenu}
            />
          )}

          {view === "project" && selectedProject && (
            <ProjectDetailsView
              project={selectedProject}
              stats={projectStats(selectedProject)}
              onBack={goToProjects}
              onAddSheet={openCreateSheet}
              onOpenSheet={openSheet}
              onDeleteSheet={askDeleteSheet}
            />
          )}

          {view === "sheet" && selectedProject && selectedSheet && (
            <SheetDetailsView
              project={selectedProject}
              sheet={selectedSheet}
              onBack={goToProject}
              onUpload={navigateToUpload}
            />
          )}
        </main>
      </div>

      {showProjectModal && (
        <ModalOverlay onClose={() => setShowProjectModal(false)}>
          <div className="an-modal">
            <div className="an-modal-header">
              <div>
                <span className="an-modal-eyebrow">PROJECT MANAGEMENT</span>
                <h2>
                  {editingProject ? "Edit Project" : "Create New Project"}
                </h2>
                <p>
                  {editingProject
                    ? "Update the project title."
                    : "Create a workspace for certificate datasets."}
                </p>
              </div>

              <button
                className="an-modal-close"
                type="button"
                onClick={() => setShowProjectModal(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form onSubmit={saveProject}>
              <label className="an-form-label" htmlFor="project-title">
                Project Title
              </label>

              {formError && (
                <p
                  style={{
                    margin: "0 0 10px",
                    color: "#b94343",
                    fontSize: "12px",
                    lineHeight: 1.5,
                    fontWeight: 600,
                  }}
                >
                  {formError}
                </p>
              )}

              <input
                id="project-title"
                className="an-form-input"
                value={projectTitle}
                onChange={(event) => setProjectTitle(event.target.value)}
                placeholder="Enter project title"
                autoFocus
                required
              />

              <div className="an-modal-actions">
                <button
                  type="button"
                  className="an-secondary-btn"
                  onClick={() => setShowProjectModal(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="an-primary-btn">
                  {editingProject ? "Save Changes" : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </ModalOverlay>
      )}

      {showSheetModal && (
        <ModalOverlay onClose={() => setShowSheetModal(false)}>
          <div className="an-modal">
            <div className="an-modal-header">
              <div>
                <span className="an-modal-eyebrow">CERTIFICATE DATASET</span>
                <h2>Add Certificate Sheet</h2>
                <p>
                  Add a separate certificate dataset inside this project.
                </p>
              </div>

              <button
                className="an-modal-close"
                type="button"
                onClick={() => setShowSheetModal(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form onSubmit={saveSheet}>
              <label className="an-form-label" htmlFor="sheet-name">
                Certificate Sheet Name
              </label>

              {formError && (
                <p
                  style={{
                    margin: "0 0 10px",
                    color: "#b94343",
                    fontSize: "12px",
                    lineHeight: 1.5,
                    fontWeight: 600,
                  }}
                >
                  {formError}
                </p>
              )}

              <input
                id="sheet-name"
                className="an-form-input"
                value={sheetName}
                onChange={(event) => setSheetName(event.target.value)}
                placeholder="e.g. AWS Workshop"
                autoFocus
                required
              />

              <div className="an-modal-actions">
                <button
                  type="button"
                  className="an-secondary-btn"
                  onClick={() => setShowSheetModal(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="an-primary-btn">
                  Create Sheet
                </button>
              </div>
            </form>
          </div>
        </ModalOverlay>
      )}

      {showDeleteModal && (
        <ModalOverlay onClose={() => setShowDeleteModal(false)}>
          <div className="an-modal an-delete-modal">
            <div className="an-delete-icon">!</div>
            <span className="an-modal-eyebrow">DELETE PROJECT</span>

            <h2>Delete this project?</h2>

            <p>
              This will remove{" "}
              <strong>{projectToDelete?.name}</strong> from the project
              workspace.
            </p>

            <div className="an-modal-actions">
              <button
                type="button"
                className="an-secondary-btn"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="an-danger-btn"
                onClick={confirmDeleteProject}
              >
                Delete Project
              </button>
            </div>
          </div>
        </ModalOverlay>
      )}

      {sheetToDelete && (
        <ModalOverlay onClose={() => setSheetToDelete(null)}>
          <div className="an-modal an-delete-modal">
            <div className="an-delete-icon">!</div>
            <span className="an-modal-eyebrow">DELETE SHEET</span>

            <h2>Delete this sheet?</h2>

            <p>
              This will remove{" "}
              <strong>{sheetToDelete.name}</strong> from{" "}
              <strong>{selectedProject?.name}</strong>.
            </p>

            <div className="an-modal-actions">
              <button
                type="button"
                className="an-secondary-btn"
                onClick={() => setSheetToDelete(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="an-danger-btn"
                onClick={confirmDeleteSheet}
              >
                Delete Sheet
              </button>
            </div>
          </div>
        </ModalOverlay>
      )}
    </div>
  );
}

function ProjectsView({
  projects,
  search,
  setSearch,
  dateFilter,
  setDateFilter,
  totalCertificates,
  totalSheets,
  onCreate,
  onOpenProject,
  onEditProject,
  onDeleteProject,
  showMoreMenu,
  setShowMoreMenu,
}) {
  return (
    <>
      <section className="an-page-heading">
        <div>
          <span className="an-eyebrow">PROJECT MANAGEMENT</span>
          <h1>Projects</h1>
          <p>Organize and manage your certificate projects.</p>
        </div>

        <button className="an-primary-btn an-create-btn" onClick={onCreate}>
          <span>＋</span>
          Create Project
        </button>
      </section>

      <section className="an-toolbar">
        <div className="an-search">
          <span aria-hidden="true">⌕</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search projects..."
            aria-label="Search projects"
          />
        </div>

        <div className="an-toolbar-right">
          <select
            value={dateFilter}
            onChange={(event) => setDateFilter(event.target.value)}
            aria-label="Filter projects by date"
          >
            <option>All Dates</option>
            <option>Today</option>
            <option>This Month</option>
            <option>This Year</option>
          </select>

          <button className="an-primary-btn an-toolbar-create" onClick={onCreate}>
            <span>＋</span>
            Create Project
          </button>
        </div>
      </section>

      <section className="an-workspace-strip">
        <div>
          <strong>{projects.length}</strong>
          <span>Visible Projects</span>
        </div>

        <div>
          <strong>{totalSheets}</strong>
          <span>Certificate Sheets</span>
        </div>

        <div>
          <strong>{totalCertificates}</strong>
          <span>Certificates</span>
        </div>
      </section>

      {projects.length > 0 ? (
        <section className="an-project-grid">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onOpen={() => onOpenProject(project)}
              onEdit={() => onEditProject(project)}
              onDelete={() => onDeleteProject(project)}
              showMenu={showMoreMenu === project.id}
              onToggleMenu={() =>
                setShowMoreMenu((current) =>
                  current === project.id ? null : project.id
                )
              }
              onCloseMenu={() => setShowMoreMenu(null)}
            />
          ))}
        </section>
      ) : (
        <div className="an-empty-state">
          <div className="an-empty-icon">▣</div>
          <span className="an-eyebrow">PROJECT WORKSPACE</span>
          <h2>No projects found</h2>
          <p>
            Create a project or change your search and date filter to see
            available workspaces.
          </p>
          <button className="an-primary-btn" onClick={onCreate}>
            ＋ Create Project
          </button>
        </div>
      )}
    </>
  );
}

function ProjectCard({
  project,
  onOpen,
  onEdit,
  onDelete,
  showMenu,
  onToggleMenu,
  onCloseMenu,
}) {
  const sheets = project.sheets || [];
  const certificates = sheets.reduce(
    (sum, sheet) => sum + Number(sheet.certificates || 0),
    0
  );

  return (
    <article className="an-project-card">
      <div className="an-card-top">
        <div className="an-project-icon">▣</div>

        <div className="an-card-menu-wrap">
          <button
            className="an-icon-btn"
            type="button"
            onClick={onToggleMenu}
            aria-label={`More options for ${project.name}`}
          >
            ⋮
          </button>

          {showMenu && (
            <div className="an-more-menu">
              <button type="button" onClick={onEdit}>
                Edit project
              </button>
              <button type="button" className="danger-text" onClick={onDelete}>
                Delete project
              </button>
              <button type="button" onClick={onCloseMenu}>
                Close
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="an-project-title-row">
        <h2>{project.name}</h2>
        <span className="an-status active">{project.status}</span>
      </div>

      <p className="an-project-description">{project.description}</p>

      <div className="an-card-stats">
        <div>
          <span>▤</span>
          <strong>{sheets.length}</strong>
          <small>Certificate Sheets</small>
        </div>

        <div>
          <span>▣</span>
          <strong>{certificates}</strong>
          <small>Certificates</small>
        </div>
      </div>

      <div className="an-card-footer">
        <span>Updated {project.updatedAt}</span>

        <button className="an-open-btn" type="button" onClick={onOpen}>
          Open Project
          <span>→</span>
        </button>
      </div>
    </article>
  );
}

function ProjectDetailsView({
  project,
  stats,
  onBack,
  onAddSheet,
  onOpenSheet,
  onDeleteSheet,
}) {
  const sheets = project.sheets || [];

  return (
    <>
      <button className="an-back-btn" type="button" onClick={onBack}>
        ← Back to Projects
      </button>

      <section className="an-detail-heading">
        <div>
          <span className="an-eyebrow">PROJECT</span>
          <h1>{project.name}</h1>
          <p>{project.description}</p>
        </div>

        <button className="an-primary-btn an-add-sheet-btn" onClick={onAddSheet}>
          <span>＋</span>
          Add Certificate Sheet
        </button>
      </section>

      <section className="an-summary-grid">
        <SummaryCard
          label="Total Certificate Sheets"
          value={stats.sheets}
          icon="▤"
          accent="blue"
        />
        <SummaryCard
          label="Total Certificates"
          value={stats.certificates}
          icon="▣"
          accent="gold"
        />
        <SummaryCard
          label="Last Updated"
          value={project.updatedAt}
          icon="◷"
          accent="green"
        />
        <SummaryCard
          label="Project Status"
          value={project.status}
          icon="✓"
          accent="blue"
        />
      </section>

      <section className="an-section-heading">
        <div>
          <span className="an-eyebrow">CERTIFICATE DATASETS</span>
          <h2>Certificate Sheets</h2>
          <p>
            Each sheet is an independent certificate dataset inside this
            project.
          </p>
        </div>

        <span className="an-count-badge">{sheets.length} Sheets</span>
      </section>

      {sheets.length > 0 ? (
        <section className="an-sheet-grid">
          {sheets.map((sheet) => (
            <SheetCard
              key={sheet.id}
              sheet={sheet}
              onOpen={() => onOpenSheet(sheet)}
              onDelete={() => onDeleteSheet(sheet)}
            />
          ))}
        </section>
      ) : (
        <div className="an-empty-sheet">
          <div className="an-empty-icon">▤</div>
          <h3>No certificate sheets yet</h3>
          <p>
            Add your first sheet to organize certificates for a workshop,
            training program, or event.
          </p>
          <button className="an-primary-btn" onClick={onAddSheet}>
            ＋ Add Certificate Sheet
          </button>
        </div>
      )}
    </>
  );
}

function SummaryCard({ label, value, icon, accent }) {
  return (
    <div className="an-summary-card">
      <div className={`an-summary-icon ${accent}`}>{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function SheetCard({ sheet, onOpen, onDelete }) {
  return (
    <article className="an-sheet-card">
      <div className="an-sheet-card-top">
        <div className="an-sheet-icon">▤</div>

        <div className="an-sheet-card-actions">
          <span className="an-status active">{sheet.status}</span>
          <button
            className="an-sheet-delete-btn"
            type="button"
            onClick={onDelete}
            title={`Delete ${sheet.name}`}
            aria-label={`Delete ${sheet.name}`}
          >
            🗑️
          </button>
        </div>
      </div>

      <h3>{sheet.name}</h3>

      <div className="an-sheet-count">
        <strong>{sheet.certificates}</strong>
        <span>Certificates</span>
      </div>

      <div className="an-sheet-meta">
        <span>Updated {sheet.updatedAt}</span>
        <span>
          {sheet.processed} processed
        </span>
      </div>

      <button className="an-open-sheet-btn" type="button" onClick={onOpen}>
        Open
        <span>→</span>
      </button>
    </article>
  );
}

function SheetDetailsView({ project, sheet, onBack, onUpload }) {
  const processingRate =
    sheet.certificates > 0
      ? Math.round((sheet.processed / sheet.certificates) * 100)
      : 0;

  return (
    <>
      <button className="an-back-btn" type="button" onClick={onBack}>
        ← Back to Project
      </button>

      <section className="an-detail-heading">
        <div>
          <span className="an-eyebrow">CERTIFICATE SHEET</span>
          <h1>{sheet.name}</h1>
          <p>
            {project.name} <span className="an-path-separator">/</span>{" "}
            {sheet.name}
          </p>
        </div>

        <button className="an-primary-btn an-upload-btn" onClick={onUpload}>
          ⇧ Upload Certificates
        </button>
      </section>

      <section className="an-summary-grid">
        <SummaryCard
          label="Total Certificates"
          value={sheet.certificates}
          icon="▣"
          accent="blue"
        />
        <SummaryCard
          label="Successfully Processed"
          value={sheet.processed}
          icon="✓"
          accent="green"
        />
        <SummaryCard
          label="Duplicate Warnings"
          value={sheet.duplicates}
          icon="!"
          accent="gold"
        />
        <SummaryCard
          label="Pending Review"
          value={sheet.pending}
          icon="◷"
          accent="orange"
        />
      </section>

      
      <section className="an-actions-section">
        <div className="an-section-heading compact">
          <div>
            <span className="an-eyebrow">SHEET ACTIONS</span>
            <h2>Manage this dataset</h2>
          </div>
        </div>

        <div className="an-action-grid">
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
            description="Review the structured data extracted from certificates."
            button="View Extracted Data"
            onClick={() =>
              window.alert("Extracted Data will be connected here next.")
            }
          />

          <ActionCard
            icon="▣"
            title="Download Excel"
            description="Export this dataset into the project workbook."
            button="Download Excel"
            onClick={() =>
              window.alert("Excel export will be connected here next.")
            }
          />
        </div>
      </section>
    </>
  );
}

function ActionCard({ icon, title, description, button, primary, onClick }) {
  return (
    <article className="an-action-card">
      <div className="an-action-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>

      <button
        className={primary ? "an-primary-btn" : "an-secondary-action-btn"}
        onClick={onClick}
      >
        {button}
      </button>
    </article>
  );
}

function ModalOverlay({ children, onClose }) {
  return (
    <div className="an-modal-overlay" onClick={onClose}>
      <div onClick={(event) => event.stopPropagation()}>{children}</div>
    </div>
  );
}

export default ProjectsPage;