import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Upload,
  FileText,
  File,
  FileImage,
  FileSpreadsheet,
  X,
  CheckCircle2,
  Clock3,
  AlertCircle,
  Download,
  Save,
  ArrowLeft,
  FolderKanban,
  ChevronRight,
  Database,
} from "lucide-react";

import "../UploadCertificatesPage.css";

const STORAGE_KEY = "akshara_nidhi_projects";
const UPLOAD_DRAFT_KEY = "akshara_nidhi_upload_draft";

const SUPPORTED_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".pdf",
  ".doc",
  ".docx",
];

const MAX_FILE_SIZE = 20 * 1024 * 1024;

/* =========================================================
   PROJECT DATA
   Uses ONLY existing localStorage data.
   No fake projects or certificate records are created.
========================================================= */

function readProjects() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return [];
    }

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.map((project) => ({
      ...project,
      sheets: Array.isArray(project.sheets) ? project.sheets : [],
    }));
  } catch {
    return [];
  }
}

/* =========================================================
   FILE HELPERS
========================================================= */

function getFileExtension(fileName) {
  const parts = fileName.split(".");
  return parts.length > 1
    ? `.${parts[parts.length - 1].toLowerCase()}`
    : "";
}

function formatFileSize(bytes) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileIcon(fileName) {
  const extension = getFileExtension(fileName);

  if (
    extension === ".jpg" ||
    extension === ".jpeg" ||
    extension === ".png"
  ) {
    return FileImage;
  }

  if (extension === ".pdf") {
    return FileText;
  }

  if (extension === ".doc" || extension === ".docx") {
    return FileSpreadsheet;
  }

  return File;
}

/* =========================================================
   SIDEBAR
   Same visual structure as ProjectsPage
========================================================= */

function Sidebar() {
  const navigate = (path) => {
    window.location.href = path;
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-logo">
          ▤
        </div>

        <div className="brand-text">
          <strong>Akshara Nidhi</strong>
          <span>Certificate Intelligence</span>
        </div>
      </div>

      <div className="sidebar-section-title">
        ADMIN PANEL
      </div>

      <nav className="sidebar-nav">
        <button
          className="sidebar-nav-item"
          type="button"
          onClick={() => navigate("/")}
        >
          <span className="nav-icon">▦</span>
          <span>Dashboard</span>
        </button>

        <button
          className="sidebar-nav-item"
          type="button"
          onClick={() => navigate("/projects")}
        >
          <span className="nav-icon">▣</span>
          <span>Projects</span>
        </button>

        <button
          className="sidebar-nav-item active"
          type="button"
        >
          <span className="nav-icon">⇧</span>
          <span>Upload Certificates</span>
        </button>

        <button
          className="sidebar-nav-item"
          type="button"
          onClick={() => console.log("Certificate Records")}
        >
          <span className="nav-icon">▤</span>
          <span>Certificate Records</span>
        </button>

        <button
          className="sidebar-nav-item"
          type="button"
          onClick={() => console.log("Reports")}
        >
          <span className="nav-icon">▥</span>
          <span>Reports</span>
        </button>

        <button
          className="sidebar-nav-item"
          type="button"
          onClick={() => console.log("Settings")}
        >
          <span className="nav-icon">⚙</span>
          <span>Settings</span>
        </button>
      </nav>

      <div className="sidebar-bottom">
        <div className="ai-ready-card">
          <div className="ai-ready-icon">
            ✓
          </div>

          <div>
            <strong>AI Extraction Ready</strong>

            <span>
              Certificates will be processed automatically after upload.
            </span>
          </div>
        </div>

        <button
          className="logout-button"
          type="button"
          onClick={() => console.log("Logout")}
        >
          <span>⇥</span>
          Logout
        </button>
      </div>
    </aside>
  );
}

/* =========================================================
   BREADCRUMB
========================================================= */

function Breadcrumb({ project, sheet }) {
  return (
    <div className="upload-breadcrumb">
      <button
        type="button"
        onClick={() => {
          window.location.href = "/projects";
        }}
      >
        Projects
      </button>

      <ChevronRight size={14} />

      {project ? (
        <>
          <span>{project.name}</span>

          <ChevronRight size={14} />
        </>
      ) : null}

      {sheet ? (
        <>
          <span>{sheet.name}</span>

          <ChevronRight size={14} />
        </>
      ) : null}

      <strong>Upload Certificates</strong>
    </div>
  );
}

/* =========================================================
   FILE ROW
========================================================= */

function SelectedFileRow({ item, onRemove }) {
  const Icon = getFileIcon(item.name);

  return (
    <div className="selected-file-row">
      <div className="selected-file-icon">
        <Icon size={20} />
      </div>

      <div className="selected-file-info">
        <strong title={item.name}>
          {item.name}
        </strong>

        <span>
          {item.extension.toUpperCase().replace(".", "")}
          {" • "}
          {formatFileSize(item.size)}
        </span>
      </div>

      <div className="selected-file-status">
        {item.status === "ready" && (
          <>
            <CheckCircle2 size={15} />
            <span>Ready</span>
          </>
        )}

        {item.status === "error" && (
          <>
            <AlertCircle size={15} />
            <span>Error</span>
          </>
        )}
      </div>

      <button
        className="remove-file-btn"
        type="button"
        onClick={() => onRemove(item.id)}
        title={`Remove ${item.name}`}
        aria-label={`Remove ${item.name}`}
      >
        <X size={17} />
      </button>
    </div>
  );
}

/* =========================================================
   EMPTY RECORDS
========================================================= */

function RecordsEmptyState() {
  return (
    <div className="records-empty">
      <div className="records-empty-icon">
        <Database size={23} />
      </div>

      <h3>
        No certificate records yet
      </h3>

      <p>
        Uploaded certificates and extracted data will appear here
        after AI/OCR processing is connected.
      </p>
    </div>
  );
}

/* =========================================================
   MAIN PAGE
========================================================= */

export default function UploadCertificatesPage() {
  const fileInputRef = useRef(null);

  const [projects, setProjects] = useState(readProjects);

  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [selectedSheetId, setSelectedSheetId] = useState("");

  const [selectedFiles, setSelectedFiles] = useState([]);

  const [isDragging, setIsDragging] = useState(false);

  const [saveMessage, setSaveMessage] = useState("");

  /* =======================================================
     READ CONTEXT FROM URL
     
     Example:
     /upload-certificates?projectId=abc&sheetId=xyz
  ======================================================= */

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    const projectId = params.get("projectId");
    const sheetId = params.get("sheetId");

    if (projectId) {
      setSelectedProjectId(projectId);
    }

    if (sheetId) {
      setSelectedSheetId(sheetId);
    }
  }, []);

  /* =======================================================
     REFRESH LOCAL PROJECT DATA
  ======================================================= */

  useEffect(() => {
    const refreshProjects = () => {
      setProjects(readProjects());
    };

    window.addEventListener("storage", refreshProjects);

    return () => {
      window.removeEventListener("storage", refreshProjects);
    };
  }, []);

  /* =======================================================
     SELECTED PROJECT
  ======================================================= */

  const selectedProject = useMemo(() => {
    return (
      projects.find(
        (project) => project.id === selectedProjectId
      ) || null
    );
  }, [projects, selectedProjectId]);

  /* =======================================================
     SELECTED SHEET
  ======================================================= */

  const selectedSheet = useMemo(() => {
    if (!selectedProject) {
      return null;
    }

    return (
      selectedProject.sheets?.find(
        (sheet) => sheet.id === selectedSheetId
      ) || null
    );
  }, [selectedProject, selectedSheetId]);

  /* =======================================================
     PROJECT CHANGE
  ======================================================= */

  const handleProjectChange = (event) => {
    const projectId = event.target.value;

    setSelectedProjectId(projectId);
    setSelectedSheetId("");
    setSaveMessage("");
  };

  /* =======================================================
     SHEET CHANGE
  ======================================================= */

  const handleSheetChange = (event) => {
    setSelectedSheetId(event.target.value);
    setSaveMessage("");
  };

  /* =======================================================
     FILE VALIDATION
  ======================================================= */

  const validateFile = (file) => {
    const extension = getFileExtension(file.name);

    if (!SUPPORTED_EXTENSIONS.includes(extension)) {
      return "Unsupported file format";
    }

    if (file.size > MAX_FILE_SIZE) {
      return "File size exceeds 20 MB";
    }

    return null;
  };

  /* =======================================================
     ADD FILES
  ======================================================= */

  const addFiles = (files) => {
    const incomingFiles = Array.from(files || []);

    if (!incomingFiles.length) {
      return;
    }

    const newItems = incomingFiles.map((file) => {
      const error = validateFile(file);

      return {
        id: `${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 9)}`,
        file,
        name: file.name,
        size: file.size,
        type: file.type,
        extension: getFileExtension(file.name),
        status: error ? "error" : "ready",
        error,
      };
    });

    setSelectedFiles((current) => {
      const existingNames = new Set(
        current.map((item) => item.name)
      );

      const uniqueItems = newItems.filter(
        (item) => !existingNames.has(item.name)
      );

      return [...current, ...uniqueItems];
    });

    setSaveMessage("");
  };

  /* =======================================================
     INPUT CHANGE
  ======================================================= */

  const handleFileChange = (event) => {
    addFiles(event.target.files);

    event.target.value = "";
  };

  /* =======================================================
     DRAG / DROP
  ======================================================= */

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();

    setIsDragging(false);

    addFiles(event.dataTransfer.files);
  };

  /* =======================================================
     REMOVE FILE
  ======================================================= */

  const removeFile = (id) => {
    setSelectedFiles((current) =>
      current.filter((item) => item.id !== id)
    );

    setSaveMessage("");
  };

  /* =======================================================
     SAVE DRAFT
     
     Only metadata is saved.
     Actual backend/database saving is intentionally not fake.
  ======================================================= */

  const handleSave = () => {
    if (!selectedProject || !selectedSheet) {
      setSaveMessage(
        "Select a project and certificate sheet first."
      );
      return;
    }

    const validFiles = selectedFiles.filter(
      (item) => item.status === "ready"
    );

    const draft = {
      projectId: selectedProject.id,
      projectName: selectedProject.name,
      sheetId: selectedSheet.id,
      sheetName: selectedSheet.name,
      files: validFiles.map((item) => ({
        name: item.name,
        size: item.size,
        type: item.type,
        extension: item.extension,
      })),
      savedAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(
        UPLOAD_DRAFT_KEY,
        JSON.stringify(draft)
      );

      setSaveMessage(
        "Upload workspace saved locally. Backend saving can be connected later."
      );
    } catch {
      setSaveMessage(
        "Unable to save the upload workspace locally."
      );
    }
  };

  /* =======================================================
     DOWNLOAD EXCEL
     
     Disabled until actual extracted records exist.
  ======================================================= */

  const handleDownloadExcel = () => {
    setSaveMessage(
      "Excel export will be connected when extracted certificate records are available."
    );
  };

  /* =======================================================
     BACK
  ======================================================= */

  const handleBack = () => {
    if (selectedProjectId) {
      window.location.href = `/projects`;
      return;
    }

    window.history.back();
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="akshara-layout upload-page-layout">

      {/* ===================================================
          COMMON SIDEBAR
      =================================================== */}

      <Sidebar />

      {/* ===================================================
          RIGHT CONTENT
      =================================================== */}

      <div className="main-area upload-main-area">

        <main className="upload-page-content">

          {/* BREADCRUMB */}

          <Breadcrumb
            project={selectedProject}
            sheet={selectedSheet}
          />

          {/* =================================================
              HEADER
          ================================================= */}

          <section className="upload-page-heading">

            <div className="upload-heading-text">

              <span className="an-eyebrow">
                UPLOAD CERTIFICATES
              </span>

              <h1>
                Upload Certificates
              </h1>

              <p>
                Upload certificate files for this certificate
                sheet and manage the extracted records.
              </p>

            </div>

            <button
              className="upload-back-btn"
              type="button"
              onClick={handleBack}
            >
              <ArrowLeft size={17} />
              Back
            </button>

          </section>

          {/* =================================================
              CONTEXT
          ================================================= */}

          <section className="context-card">

            <div className="context-heading">
              <div className="context-icon">
                <FolderKanban size={19} />
              </div>

              <div>
                <span className="context-label">
                  CERTIFICATE DATASET
                </span>

                <h2>
                  Select Upload Context
                </h2>
              </div>
            </div>

            <div className="context-fields">

              <div className="context-field">

                <label htmlFor="upload-project">
                  Project
                </label>

                <select
                  id="upload-project"
                  value={selectedProjectId}
                  onChange={handleProjectChange}
                >
                  <option value="">
                    Select Project
                  </option>

                  {projects.map((project) => (
                    <option
                      key={project.id}
                      value={project.id}
                    >
                      {project.name}
                    </option>
                  ))}
                </select>

              </div>

              <div className="context-field">

                <label htmlFor="upload-sheet">
                  Certificate Sheet
                </label>

                <select
                  id="upload-sheet"
                  value={selectedSheetId}
                  onChange={handleSheetChange}
                  disabled={!selectedProject}
                >
                  <option value="">
                    {selectedProject
                      ? "Select Certificate Sheet"
                      : "Select Project First"}
                  </option>

                  {selectedProject?.sheets?.map((sheet) => (
                    <option
                      key={sheet.id}
                      value={sheet.id}
                    >
                      {sheet.name}
                    </option>
                  ))}
                </select>

              </div>

            </div>

            {!projects.length && (
              <div className="context-empty">
                <AlertCircle size={17} />

                <span>
                  No existing projects are available yet.
                  Create a project and certificate sheet from
                  the Projects page first.
                </span>
              </div>
            )}

          </section>

          {/* =================================================
              SELECTED CONTEXT
          ================================================= */}

          {selectedProject && selectedSheet && (
            <div className="selected-context-bar">

              <div>
                <span>
                  PROJECT
                </span>

                <strong>
                  {selectedProject.name}
                </strong>
              </div>

              <ChevronRight size={17} />

              <div>
                <span>
                  CERTIFICATE SHEET
                </span>

                <strong>
                  {selectedSheet.name}
                </strong>
              </div>

            </div>
          )}

          {/* =================================================
              UPLOAD WORKSPACE
          ================================================= */}

          <section className="upload-workspace-card">

            <div className="workspace-header">

              <div>

                <span className="an-eyebrow">
                  FILE UPLOAD
                </span>

                <h2>
                  Add Certificate Files
                </h2>

                <p>
                  Select one or multiple certificate files
                  to prepare them for future AI/OCR processing.
                </p>

              </div>

              <div className="workspace-count">
                <strong>
                  {selectedFiles.length}
                </strong>

                <span>
                  Selected
                </span>
              </div>

            </div>

            {/* DROP ZONE */}

            <div
              className={`upload-drop-zone ${
                isDragging ? "dragging" : ""
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" ||
                  event.key === " "
                ) {
                  fileInputRef.current?.click();
                }
              }}
            >

              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                onChange={handleFileChange}
                hidden
              />

              <div className="drop-icon">
                <Upload size={27} />
              </div>

              <h3>
                Drag &amp; Drop certificates here
              </h3>

              <p>
                or <strong>click to browse files</strong>
              </p>

              <span className="supported-files">
                JPG, JPEG, PNG, PDF, DOC, DOCX
                {" • "}
                Maximum 20 MB per file
              </span>

            </div>

            {/* =================================================
                FILE LIST
            ================================================= */}

            {selectedFiles.length > 0 && (
              <div className="selected-files-section">

                <div className="selected-files-heading">

                  <div>
                    <h3>
                      Selected Files
                    </h3>

                    <p>
                      Files are ready for backend upload
                      and AI/OCR processing integration.
                    </p>
                  </div>

                  <span>
                    {selectedFiles.length} file
                    {selectedFiles.length !== 1
                      ? "s"
                      : ""}
                  </span>

                </div>

                <div className="selected-files-list">

                  {selectedFiles.map((item) => (
                    <SelectedFileRow
                      key={item.id}
                      item={item}
                      onRemove={removeFile}
                    />
                  ))}

                </div>

              </div>
            )}

            {/* =================================================
                PROCESSING NOTE
            ================================================= */}

            <div className="processing-note">

              <div className="processing-note-icon">
                <Clock3 size={17} />
              </div>

              <div>
                <strong>
                  AI/OCR processing ready for integration
                </strong>

                <p>
                  Processing status will be connected to the
                  backend once the certificate extraction API
                  is available. No sample extraction results
                  are being generated here.
                </p>
              </div>

            </div>

          </section>

          {/* =================================================
              CERTIFICATE RECORDS
          ================================================= */}

          <section className="records-card">

            <div className="records-header">

              <div>

                <span className="an-eyebrow">
                  EXTRACTED DATA
                </span>

                <h2>
                  Certificate Records
                </h2>

                <p>
                  Structured certificate information will appear
                  here after AI/OCR extraction.
                </p>

              </div>

              <div className="records-actions">

                <button
                  type="button"
                  className="secondary-action-btn"
                  onClick={handleSave}
                >
                  <Save size={16} />
                  Save
                </button>

                <button
                  type="button"
                  className="primary-action-btn"
                  onClick={handleDownloadExcel}
                  disabled
                  title="Available after extracted records are connected"
                >
                  <Download size={16} />
                  Download Excel
                </button>

              </div>

            </div>

            <div className="records-table-wrapper">

              <table className="records-table">

                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Certificate ID / Roll Number</th>
                    <th>Event / Workshop</th>
                    <th>Date</th>
                    <th>Department</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  <tr>
                    <td colSpan="7">
                      <RecordsEmptyState />
                    </td>
                  </tr>
                </tbody>

              </table>

            </div>

          </section>

          {/* =================================================
              BOTTOM ACTIONS
          ================================================= */}

          <div className="bottom-actions">

            <button
              type="button"
              className="bottom-back-btn"
              onClick={handleBack}
            >
              <ArrowLeft size={16} />
              Back to Project
            </button>

            <div className="bottom-action-right">

              {saveMessage && (
                <span className="save-message">
                  {saveMessage}
                </span>
              )}

              <button
                type="button"
                className="secondary-action-btn"
                onClick={handleSave}
              >
                <Save size={16} />
                Save
              </button>

              <button
                type="button"
                className="primary-action-btn"
                disabled
                onClick={handleDownloadExcel}
              >
                <Download size={16} />
                Download Excel
              </button>

            </div>

          </div>

        </main>

      </div>

    </div>
  );
}