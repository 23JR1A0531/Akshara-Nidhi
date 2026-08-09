import React, { useEffect, useMemo, useState } from "react";
import "./ProjectsPage.css";

const STORAGE_KEY = "akshara_nidhi_projects";

function ProjectsPage() {
  /* =====================================================
     PROJECT DATA
  ===================================================== */

  const [projects, setProjects] = useState(() => {
    try {
      const savedProjects = localStorage.getItem(STORAGE_KEY);

      return savedProjects
        ? JSON.parse(savedProjects)
        : [];
    } catch {
      return [];
    }
  });

  /* =====================================================
     FILTERS
  ===================================================== */

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All Status");
  const [date, setDate] = useState("All Dates");
  const [sort, setSort] = useState("Latest");

  /* =====================================================
     MODALS
  ===================================================== */

  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [editingProject, setEditingProject] = useState(null);
  const [projectToDelete, setProjectToDelete] = useState(null);

  /* =====================================================
     FORM
  ===================================================== */

  const emptyForm = {
    name: "",
    description: "",
    certificateType: "",
    rollRequirement: "",
    startDate: "",
    endDate: "",
  };

  const [formData, setFormData] = useState(emptyForm);

  /* =====================================================
     SAVE PROJECTS
  ===================================================== */

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(projects)
    );
  }, [projects]);

  /* =====================================================
     FILTER + SORT
  ===================================================== */

  const filteredProjects = useMemo(() => {
    let result = [...projects];

    if (search.trim()) {
      const keyword = search.toLowerCase();

      result = result.filter(
        (project) =>
          project.name
            .toLowerCase()
            .includes(keyword) ||
          project.description
            .toLowerCase()
            .includes(keyword)
      );
    }

    if (status !== "All Status") {
      result = result.filter(
        (project) =>
          project.status === status
      );
    }

    if (date !== "All Dates") {
      const now = new Date();

      result = result.filter((project) => {
        const projectDate =
          new Date(project.createdISO);

        if (date === "Today") {
          return (
            projectDate.toDateString() ===
            now.toDateString()
          );
        }

        if (date === "This Month") {
          return (
            projectDate.getMonth() ===
              now.getMonth() &&
            projectDate.getFullYear() ===
              now.getFullYear()
          );
        }

        if (date === "This Year") {
          return (
            projectDate.getFullYear() ===
            now.getFullYear()
          );
        }

        return true;
      });
    }

    if (sort === "Latest") {
      result.sort(
        (a, b) =>
          new Date(b.createdISO) -
          new Date(a.createdISO)
      );
    }

    if (sort === "Oldest") {
      result.sort(
        (a, b) =>
          new Date(a.createdISO) -
          new Date(b.createdISO)
      );
    }

    if (sort === "A-Z") {
      result.sort((a, b) =>
        a.name.localeCompare(b.name)
      );
    }

    if (sort === "Z-A") {
      result.sort((a, b) =>
        b.name.localeCompare(a.name)
      );
    }

    return result;
  }, [
    projects,
    search,
    status,
    date,
    sort,
  ]);

  /* =====================================================
     STATISTICS
  ===================================================== */

  const totalProjects = projects.length;

  const totalCertificates =
    projects.reduce(
      (sum, project) =>
        sum +
        Number(project.certificates || 0),
      0
    );

  const totalStudents =
    projects.reduce(
      (sum, project) =>
        sum +
        Number(project.students || 0),
      0
    );

  const completedProjects =
    projects.filter(
      (project) =>
        project.status === "Completed"
    ).length;

  /* =====================================================
     FORM INPUT
  ===================================================== */

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  /* =====================================================
     CREATE MODAL
  ===================================================== */

  const openCreateModal = () => {
    setEditingProject(null);
    setFormData(emptyForm);
    setShowModal(true);
  };

  /* =====================================================
     EDIT MODAL
  ===================================================== */

  const openEditModal = (project) => {
    setEditingProject(project);

    setFormData({
      name: project.name,
      description: project.description,
      certificateType:
        project.certificateType || "",
      rollRequirement:
        project.rollRequirement || "",
      startDate:
        project.startDate || "",
      endDate:
        project.endDate || "",
    });

    setShowModal(true);
  };

  /* =====================================================
     CREATE / UPDATE
  ===================================================== */

  const saveProject = (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      return;
    }

    /* UPDATE */

    if (editingProject) {
      setProjects((previousProjects) =>
        previousProjects.map((project) =>
          project.id ===
          editingProject.id
            ? {
                ...project,

                name: formData.name,

                description:
                  formData.description,

                certificateType:
                  formData.certificateType,

                rollRequirement:
                  formData.rollRequirement,

                startDate:
                  formData.startDate,

                endDate:
                  formData.endDate,

                updated: "Just now",
              }
            : project
        )
      );

      setShowModal(false);
      setEditingProject(null);
      setFormData(emptyForm);

      return;
    }

    /* CREATE */

    const now = new Date();

    const newProject = {
      id: Date.now(),

      name: formData.name,

      description:
        formData.description ||
        "Certificate management project.",

      certificateType:
        formData.certificateType,

      rollRequirement:
        formData.rollRequirement,

      startDate:
        formData.startDate,

      endDate:
        formData.endDate,

      certificates: 0,

      students: 0,

      status: "Pending",

      createdISO:
        now.toISOString(),

      created:
        now.toLocaleDateString(
          "en-US",
          {
            month: "short",
            day: "2-digit",
            year: "numeric",
          }
        ),

      updated: "Just now",
    };

    setProjects((previousProjects) => [
      newProject,
      ...previousProjects,
    ]);

    setShowModal(false);
    setFormData(emptyForm);
  };

  /* =====================================================
     DELETE
  ===================================================== */

  const askDelete = (project) => {
    setProjectToDelete(project);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (!projectToDelete) {
      return;
    }

    setProjects((previousProjects) =>
      previousProjects.filter(
        (project) =>
          project.id !==
          projectToDelete.id
      )
    );

    setProjectToDelete(null);
    setShowDeleteModal(false);
  };

  /* =====================================================
     CLEAR FILTERS
  ===================================================== */

  const clearFilters = () => {
    setSearch("");
    setStatus("All Status");
    setDate("All Dates");
    setSort("Latest");
  };

  /* =====================================================
     NAVIGATION MENU
  ===================================================== */

  const navigationItems = [
    {
      icon: "▦",
      label: "Dashboard",
    },
    {
      icon: "▣",
      label: "Projects",
      active: true,
    },
    {
      icon: "⇧",
      label: "Upload Certificates",
    },
    {
      icon: "▤",
      label: "Certificate Records",
    },
    {
      icon: "▥",
      label: "Reports",
    },
    {
      icon: "⚙",
      label: "Settings",
    },
  ];

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div className="akshara-layout">

      {/* =================================================
          LEFT SIDEBAR
      ================================================= */}

      <aside className="sidebar">

        {/* BRAND */}

        <div className="sidebar-brand">

          <div className="brand-logo">
            ▤
          </div>

          <div className="brand-text">

            <strong>
              Akshara Nidhi
            </strong>

            <span>
              Certificate Intelligence
            </span>

          </div>

        </div>


        {/* ADMIN PANEL */}

        <div className="sidebar-section-title">
          ADMIN PANEL
        </div>


        {/* NAVIGATION */}

        <nav className="sidebar-nav">

          {navigationItems.map(
            (item) => (

              <button
                key={item.label}
                className={`sidebar-nav-item ${
                  item.active
                    ? "active"
                    : ""
                }`}
                type="button"
              >

                <span className="nav-icon">
                  {item.icon}
                </span>

                <span>
                  {item.label}
                </span>

              </button>

            )
          )}

        </nav>


        {/* SIDEBAR BOTTOM */}

        <div className="sidebar-bottom">

          <div className="ai-ready-card">

            <div className="ai-ready-icon">
              ✓
            </div>

            <div>

              <strong>
                AI Extraction Ready
              </strong>

              <span>
                Certificates will be processed
                automatically after upload.
              </span>

            </div>

          </div>


          <button
            className="logout-button"
            type="button"
          >

            <span>
              ⇥
            </span>

            Logout

          </button>

        </div>

      </aside>


      {/* =================================================
          MAIN AREA
      ================================================= */}

      <div className="main-area">

        {/* TOP HEADER */}

        <header className="top-header">

          <div className="top-header-left">

            <div className="header-label">
              ADMINISTRATOR
            </div>

            <h2>
              Projects
            </h2>

            <p>
              Organize and manage your
              certificate projects.
            </p>

          </div>


          <div className="top-header-right">

            <div className="global-search">

              <span>
                ⌕
              </span>

              <input
                placeholder="Search..."
              />

              <kbd>
                Ctrl K
              </kbd>

            </div>


            <button
              className="notification-button"
              type="button"
            >
              ♧
              <b>3</b>
            </button>


            <div className="admin-profile">

              <div className="profile-avatar">
                A
              </div>

              <div className="profile-info">

                <strong>
                  Admin
                </strong>

                <span>
                  Administrator
                </span>

              </div>

              <span>
                ⌄
              </span>

            </div>

          </div>

        </header>


        {/* =================================================
            PAGE CONTENT
        ================================================= */}

        <main className="projects-content">

          {/* PAGE TITLE */}

          <div className="projects-header">

            <div>

              <div className="page-eyebrow">
                PROJECT MANAGEMENT
              </div>

              <h1>
                Projects
              </h1>

              <p>
                Organize and manage certificate
                data by project.
              </p>

            </div>


            <button
              className="create-project-btn"
              onClick={openCreateModal}
            >

              <span>
                ＋
              </span>

              Create Project

            </button>

          </div>


          {/* =================================================
              SUMMARY
          ================================================= */}

          {projects.length > 0 && (

            <div className="project-summary">

              <div className="summary-card">

                <div className="summary-icon blue">
                  ▣
                </div>

                <div>

                  <span>
                    Total Projects
                  </span>

                  <strong>
                    {totalProjects}
                  </strong>

                  <small>
                    Projects created
                  </small>

                </div>

              </div>


              <div className="summary-card">

                <div className="summary-icon gold">
                  ▤
                </div>

                <div>

                  <span>
                    Total Certificates
                  </span>

                  <strong>
                    {totalCertificates}
                  </strong>

                  <small>
                    Certificates uploaded
                  </small>

                </div>

              </div>


              <div className="summary-card">

                <div className="summary-icon green">
                  ✓
                </div>

                <div>

                  <span>
                    Total Students
                  </span>

                  <strong>
                    {totalStudents}
                  </strong>

                  <small>
                    Students included
                  </small>

                </div>

              </div>


              <div className="summary-card">

                <div className="summary-icon orange">
                  ◷
                </div>

                <div>

                  <span>
                    Completed
                  </span>

                  <strong>
                    {completedProjects}
                  </strong>

                  <small>
                    Projects completed
                  </small>

                </div>

              </div>

            </div>

          )}


          {/* =================================================
              FILTERS
          ================================================= */}

          <div className="project-filters">

            <div className="search-box">

              <span className="search-icon">
                ⌕
              </span>

              <input
                type="text"
                placeholder="Search Projects..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
              />

            </div>


            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value)
              }
            >

              <option>
                All Status
              </option>

              <option>
                Completed
              </option>

              <option>
                In Progress
              </option>

              <option>
                Pending
              </option>

            </select>


            <select
              value={date}
              onChange={(e) =>
                setDate(e.target.value)
              }
            >

              <option>
                All Dates
              </option>

              <option>
                Today
              </option>

              <option>
                This Month
              </option>

              <option>
                This Year
              </option>

            </select>


            <select
              value={sort}
              onChange={(e) =>
                setSort(e.target.value)
              }
            >

              <option>
                Latest
              </option>

              <option>
                Oldest
              </option>

              <option>
                A-Z
              </option>

              <option>
                Z-A
              </option>

            </select>

          </div>


          {/* =================================================
              NO RESULTS
          ================================================= */}

          {projects.length > 0 &&
            filteredProjects.length === 0 && (

              <div className="no-results">

                <div className="no-results-icon">
                  ⌕
                </div>

                <h3>
                  No matching projects
                </h3>

                <p>
                  Try changing your search
                  or filters.
                </p>

                <button
                  onClick={clearFilters}
                >
                  Clear Filters
                </button>

              </div>

            )}


          {/* =================================================
              PROJECT GRID
          ================================================= */}

          {filteredProjects.length > 0 ? (

            <div className="projects-grid">

              {filteredProjects.map(
                (project) => (

                  <ProjectCard
                    key={project.id}
                    project={project}
                    onEdit={openEditModal}
                    onDelete={askDelete}
                  />

                )
              )}

            </div>

          ) : projects.length === 0 ? (

            <EmptyState
              onCreate={openCreateModal}
            />

          ) : null}

        </main>

      </div>


      {/* =================================================
          CREATE / EDIT MODAL
      ================================================= */}

      {showModal && (

        <div
          className="modal-overlay"
          onClick={() =>
            setShowModal(false)
          }
        >

          <div
            className="create-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <div className="modal-header">

              <div>

                <div className="modal-label">
                  PROJECT
                </div>

                <h2>
                  {editingProject
                    ? "Edit Project"
                    : "Create Project"}
                </h2>

                <p className="modal-subtitle">
                  {editingProject
                    ? "Update project information."
                    : "Set up a new certificate project."}
                </p>

              </div>


              <button
                className="close-btn"
                onClick={() =>
                  setShowModal(false)
                }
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
              />


              <label>
                Description <span>*</span>
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe the project..."
                required
              />


              <label>
                Certificate Type <span>*</span>
              </label>

              <select
                name="certificateType"
                value={formData.certificateType}
                onChange={handleInputChange}
                required
              >

                <option value="">
                  Select certificate type
                </option>

                <option>
                  Participation
                </option>

                <option>
                  Completion
                </option>

                <option>
                  Achievement
                </option>

                <option>
                  Training
                </option>

                <option>
                  Internship
                </option>

                <option>
                  Workshop
                </option>

              </select>


              <label>
                Roll Number Requirement <span>*</span>
              </label>

              <select
                name="rollRequirement"
                value={formData.rollRequirement}
                onChange={handleInputChange}
                required
              >

                <option value="">
                  Select requirement
                </option>

                <option>
                  Required
                </option>

                <option>
                  Optional
                </option>

                <option>
                  Not Required
                </option>

              </select>


              <div className="date-row">

                <div>

                  <label>
                    Start Date <span>*</span>
                  </label>

                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    required
                  />

                </div>


                <div>

                  <label>
                    End Date <span>*</span>
                  </label>

                  <input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    required
                  />

                </div>

              </div>


              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() =>
                    setShowModal(false)
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="modal-create-btn"
                >
                  {editingProject
                    ? "Save Changes"
                    : "Create Project"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}


      {/* =================================================
          DELETE MODAL
      ================================================= */}

      {showDeleteModal && (

        <div className="modal-overlay">

          <div className="delete-modal">

            <div className="delete-icon">
              !
            </div>

            <h2>
              Delete Project?
            </h2>

            <p>
              Are you sure you want to delete
              <strong>
                {" "}
                {projectToDelete?.name}
              </strong>
              ?
            </p>

            <p className="warning-text">
              This action cannot be undone.
            </p>

            <div className="modal-actions">

              <button
                className="cancel-btn"
                onClick={() =>
                  setShowDeleteModal(false)
                }
              >
                Cancel
              </button>

              <button
                className="delete-confirm-btn"
                onClick={confirmDelete}
              >
                Delete Project
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}


/* =====================================================
   PROJECT CARD
===================================================== */

function ProjectCard({
  project,
  onEdit,
  onDelete,
}) {

  const statusClass =
    project.status
      .toLowerCase()
      .replace(" ", "-");

  return (

    <div className="project-card">

      <div className="card-top">

        <div className="folder-icon">
          📁
        </div>

        <span
          className={`status-badge ${statusClass}`}
        >
          {project.status}
        </span>

        <button
          className="more-btn"
          type="button"
          onClick={() =>
            onEdit(project)
          }
        >
          ⋮
        </button>

      </div>


      <h2>
        {project.name}
      </h2>


      <p className="project-description">
        {project.description}
      </p>


      <div className="project-stats">

        <div className="stat">

          <span className="stat-icon">
            ▤
          </span>

          <div>

            <small>
              Certificates
            </small>

            <strong>
              {project.certificates}
            </strong>

          </div>

        </div>


        <div className="stat">

          <span className="stat-icon">
            ●
          </span>

          <div>

            <small>
              Students
            </small>

            <strong>
              {project.students}
            </strong>

          </div>

        </div>

      </div>


      <div className="project-dates">

        <span>
          Created: {project.created}
        </span>

        <span>
          Updated: {project.updated}
        </span>

      </div>


      <div className="project-actions">

        <button
          type="button"
          onClick={() =>
            alert(
              `Opening ${project.name}`
            )
          }
        >
          <span>□</span>
          Open
        </button>


        <button
          type="button"
          onClick={() =>
            alert(
              "Upload module will be connected next."
            )
          }
        >
          <span>⇧</span>
          Upload
        </button>


        <button
          type="button"
          onClick={() =>
            alert(
              "Extracted data module will be connected next."
            )
          }
        >
          <span>▤</span>
          Data
        </button>


        <button
          type="button"
          onClick={() =>
            alert(
              "Excel download will be connected next."
            )
          }
        >
          <span>▣</span>
          Excel
        </button>


        <button
          type="button"
          onClick={() =>
            onEdit(project)
          }
        >
          <span>✎</span>
          Edit
        </button>

      </div>


      <button
        className="delete-project-btn"
        type="button"
        onClick={() =>
          onDelete(project)
        }
      >
        Delete Project
      </button>

    </div>
  );
}


/* =====================================================
   EMPTY STATE
===================================================== */

function EmptyState({ onCreate }) {

  return (

    <div className="empty-state">

      <div className="empty-icon">
        📁
      </div>

      <div>

        <div className="empty-eyebrow">
          PROJECT WORKSPACE
        </div>

        <h2>
          No projects yet
        </h2>

        <p>
          Create your first project to start
          organizing certificate data.
        </p>

      </div>

      <button
        className="empty-create-btn"
        onClick={onCreate}
      >
        ＋ Create Project
      </button>

    </div>

  );
}


export default ProjectsPage;