import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Upload,
  FileText,
  File,
  FileImage,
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
  Brain,
  Settings2,
  Plus,
  RotateCcw,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import "../UploadCertificatesPage.css";

const STORAGE_KEY = "akshara_nidhi_projects";
const UPLOAD_DRAFT_KEY = "akshara_nidhi_upload_draft";

const SUPPORTED_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".pdf",
];

const MAX_FILE_SIZE = 20 * 1024 * 1024;

const NAVIGATION_PATHS = {
  dashboard: "/",
  projects: "/projects",
  uploadCertificates: "/upload-certificates",
  certificateRecords: "/certificate-records",
  reports: "/reports",
  settings: "/settings",
};

/* =========================================================
   HELPERS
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
      sheets: Array.isArray(project.sheets)
        ? project.sheets
        : [],
    }));
  } catch {
    return [];
  }
}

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

  return File;
}

function createId() {
  return `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 10)}`;
}

/* =========================================================
   BREADCRUMB
========================================================= */

function Breadcrumb({ project, sheet }) {
  const goToProjects = () => {
    window.location.href = NAVIGATION_PATHS.projects;
  };

  return (
    <div className="upload-breadcrumb">
      <button type="button" onClick={goToProjects}>
        Projects
      </button>

      <ChevronRight size={14} />

      {project && (
        <>
          <span>{project.name}</span>
          <ChevronRight size={14} />
        </>
      )}

      {sheet && (
        <>
          <span>{sheet.name}</span>
          <ChevronRight size={14} />
        </>
      )}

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
        <strong title={item.name}>{item.name}</strong>

        <span>
          {item.extension
            .toUpperCase()
            .replace(".", "")}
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
            <span>{item.error || "Error"}</span>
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

      <h3>No certificate records yet</h3>

      <p>
        Uploaded certificates and extracted data
        will appear here after processing.
      </p>
    </div>
  );
}

/* =========================================================
   EXTRACTION MODAL
========================================================= */

function ExtractionModeModal({
  mode,
  setMode,
  onClose,
  onNext,
}) {
  return (
    <div className="an-modal-overlay">
      <div className="an-modal extraction-mode-modal">
        <div className="an-modal-header">
          <div>
            <span className="an-eyebrow">
              CERTIFICATE EXTRACTION
            </span>

            <h2>
              How do you want to extract certificate data?
            </h2>

            <p>
              Choose how the certificate information
              should be extracted.
            </p>
          </div>

          <button
            type="button"
            className="an-modal-close"
            onClick={onClose}
          >
            <X size={19} />
          </button>
        </div>

        <div className="extraction-mode-options">
          <button
            type="button"
            className={`extraction-mode-card ${
              mode === "ai" ? "selected" : ""
            }`}
            onClick={() => setMode("ai")}
          >
            <div className="mode-card-icon">
              <Brain size={24} />
            </div>

            <div>
              <strong>AI Extraction</strong>

              <span>
                Automatically identify meaningful
                certificate fields using AI.
              </span>
            </div>

            <div className="mode-radio">
              {mode === "ai" ? "✓" : ""}
            </div>
          </button>

          <button
            type="button"
            className={`extraction-mode-card ${
              mode === "manual" ? "selected" : ""
            }`}
            onClick={() => setMode("manual")}
          >
            <div className="mode-card-icon">
              <Settings2 size={24} />
            </div>

            <div>
              <strong>Manual Extraction</strong>

              <span>
                Specify the fields you want the
                backend to extract.
              </span>
            </div>

            <div className="mode-radio">
              {mode === "manual" ? "✓" : ""}
            </div>
          </button>
        </div>

        <div className="an-modal-actions">
          <button
            type="button"
            className="secondary-action-btn"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="button"
            className="primary-action-btn"
            onClick={onNext}
          >
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   MANUAL FIELD MODAL
========================================================= */

function ManualFieldsModal({
  fields,
  setFields,
  onBack,
  onExtract,
  onClose,
}) {
  const addField = () => {
    setFields((current) => [
      ...current,
      "",
    ]);
  };

  const updateField = (index, value) => {
    setFields((current) =>
      current.map((field, fieldIndex) =>
        fieldIndex === index
          ? value
          : field
      )
    );
  };

  const removeField = (index) => {
    setFields((current) =>
      current.filter(
        (_, fieldIndex) =>
          fieldIndex !== index
      )
    );
  };

  const validFields = fields.filter(
    (field) => field.trim()
  );

  return (
    <div className="an-modal-overlay">
      <div className="an-modal manual-fields-modal">
        <div className="an-modal-header">
          <div>
            <span className="an-eyebrow">
              MANUAL EXTRACTION
            </span>

            <h2>
              Specify certificate fields
            </h2>

            <p>
              Enter the fields you want the backend
              to extract from the certificate.
            </p>
          </div>

          <button
            type="button"
            className="an-modal-close"
            onClick={onClose}
          >
            <X size={19} />
          </button>
        </div>

        <div className="manual-fields-list">
          {fields.map((field, index) => (
            <div
              className="manual-field-row"
              key={`manual-field-${index}`}
            >
              <input
                type="text"
                value={field}
                placeholder={
                  index === 0
                    ? "Name"
                    : index === 1
                    ? "Roll Number"
                    : "Enter field name"
                }
                onChange={(event) =>
                  updateField(
                    index,
                    event.target.value
                  )
                }
              />

              <button
                type="button"
                className="remove-manual-field"
                onClick={() =>
                  removeField(index)
                }
                disabled={fields.length === 1}
                title="Remove field"
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          className="add-field-btn"
          onClick={addField}
        >
          <Plus size={16} />
          Add Field
        </button>

        <div className="manual-field-note">
          <AlertCircle size={16} />

          <span>
            Only the fields you specify will be
            requested from the backend in manual
            extraction mode.
          </span>
        </div>

        <div className="an-modal-actions">
          <button
            type="button"
            className="secondary-action-btn"
            onClick={onBack}
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <button
            type="button"
            className="primary-action-btn"
            onClick={onExtract}
            disabled={!validFields.length}
          >
            Extract Data
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   PROCESSING MODAL
========================================================= */

function ProcessingModal({ mode, fileCount }) {
  return (
    <div className="an-modal-overlay">
      <div className="an-modal processing-modal">
        <div className="processing-animation">
          {mode === "ai" ? (
            <Brain size={32} />
          ) : (
            <Settings2 size={32} />
          )}
        </div>

        <span className="an-eyebrow">
          {mode === "ai"
            ? "AI EXTRACTION"
            : "MANUAL EXTRACTION"}
        </span>

        <h2>
          {mode === "ai"
            ? "AI is analyzing this certificate..."
            : "Extracting requested certificate fields..."}
        </h2>

        <p>
          Processing {fileCount} certificate
          {fileCount !== 1 ? "s" : ""}.
        </p>

        <div className="processing-spinner" />

        <span className="processing-small-text">
          Please wait while the extraction workflow
          is prepared for backend processing.
        </span>
      </div>
    </div>
  );
}

/* =========================================================
   EXTRACTION RESULT MODAL
========================================================= */

function ExtractionResultModal({
  result,
  mode,
  requestedFields,
  onClose,
  onRetry,
  onSave,
}) {
  const entries = Object.entries(result || {});

  return (
    <div className="an-modal-overlay">
      <div className="an-modal extraction-result-modal">
        <div className="an-modal-header">
          <div>
            <span className="an-eyebrow">
              EXTRACTION RESULT
            </span>

            <h2>
              Review Extracted Data
            </h2>

            <p>
              Review the extracted certificate
              information before saving.
            </p>
          </div>

          <button
            type="button"
            className="an-modal-close"
            onClick={onClose}
          >
            <X size={19} />
          </button>
        </div>

        <div className="extraction-result-meta">
          <span>
            Mode
          </span>

          <strong>
            {mode === "ai"
              ? "AI Extraction"
              : "Manual Extraction"}
          </strong>

          {mode === "manual" &&
            requestedFields?.length > 0 && (
              <>
                <span>
                  Requested fields
                </span>

                <strong>
                  {requestedFields.length}
                </strong>
              </>
            )}
        </div>

        {entries.length > 0 ? (
          <div className="dynamic-fields-list">
            {entries.map(([key, value]) => (
              <div
                className="dynamic-field-row"
                key={key}
              >
                <div className="dynamic-field-name">
                  {key}
                </div>

                <div className="dynamic-field-value">
                  {value === null ||
                  value === undefined ||
                  String(value).trim() === ""
                    ? "Not available"
                    : String(value)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="extraction-empty-state">
            <AlertCircle size={21} />

            <strong>
              No extracted fields available
            </strong>

            <p>
              The backend did not return any
              extracted values for this certificate.
            </p>
          </div>
        )}

        <div className="an-modal-actions">
          <button
            type="button"
            className="secondary-action-btn"
            onClick={onRetry}
          >
            <RotateCcw size={16} />
            Retry
          </button>

          <button
            type="button"
            className="primary-action-btn"
            onClick={onSave}
          >
            <Save size={16} />
            Save Review
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   EXTRACTION ERROR MODAL
========================================================= */

function ExtractionErrorModal({
  message,
  onRetry,
  onClose,
}) {
  return (
    <div className="an-modal-overlay">
      <div className="an-modal extraction-error-modal">
        <div className="error-modal-icon">
          <AlertCircle size={28} />
        </div>

        <span className="an-eyebrow">
          EXTRACTION ERROR
        </span>

        <h2>
          Certificate processing failed
        </h2>

        <p>
          {message ||
            "Unable to process the certificate."}
        </p>

        <div className="an-modal-actions">
          <button
            type="button"
            className="secondary-action-btn"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="button"
            className="primary-action-btn"
            onClick={onRetry}
          >
            <RotateCcw size={16} />
            Retry
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   MAIN PAGE
========================================================= */

export default function UploadCertificatesPage() {
  const fileInputRef = useRef(null);

  const [projects, setProjects] =
    useState(readProjects);

  const [
    selectedProjectId,
    setSelectedProjectId,
  ] = useState("");

  const [
    selectedSheetId,
    setSelectedSheetId,
  ] = useState("");

  const [
    selectedFiles,
    setSelectedFiles,
  ] = useState([]);

  const [
    isDragging,
    setIsDragging,
  ] = useState(false);

  const [
    saveMessage,
    setSaveMessage,
  ] = useState("");

  /* =======================================================
     EXTRACTION STATE
  ======================================================= */

  const [
    showExtractionMode,
    setShowExtractionMode,
  ] = useState(false);

  const [
    extractionMode,
    setExtractionMode,
  ] = useState("ai");

  const [
    showManualFields,
    setShowManualFields,
  ] = useState(false);

  const [
    manualFields,
    setManualFields,
  ] = useState([
    "Name",
    "Roll Number",
    "Certificate ID",
  ]);

  const [
    isProcessing,
    setIsProcessing,
  ] = useState(false);

  const [
    showResult,
    setShowResult,
  ] = useState(false);

  const [
    showError,
    setShowError,
  ] = useState(false);

  const [
    extractionError,
    setExtractionError,
  ] = useState("");

  const [
    extractionResult,
    setExtractionResult,
  ] = useState({});

  /* =======================================================
     URL CONTEXT
  ======================================================= */

  useEffect(() => {
    const params = new URLSearchParams(
      window.location.search
    );

    const projectId =
      params.get("projectId");

    const sheetId =
      params.get("sheetId");

    if (projectId) {
      setSelectedProjectId(projectId);
    }

    if (sheetId) {
      setSelectedSheetId(sheetId);
    }
  }, []);

  /* =======================================================
     REFRESH PROJECTS
  ======================================================= */

  useEffect(() => {
    const refreshProjects = () => {
      setProjects(readProjects());
    };

    window.addEventListener(
      "storage",
      refreshProjects
    );

    return () => {
      window.removeEventListener(
        "storage",
        refreshProjects
      );
    };
  }, []);

  /* =======================================================
     SELECTED PROJECT
  ======================================================= */

  const selectedProject = useMemo(() => {
    return (
      projects.find(
        (project) =>
          project.id === selectedProjectId
      ) || null
    );
  }, [
    projects,
    selectedProjectId,
  ]);

  /* =======================================================
     SELECTED SHEET
  ======================================================= */

  const selectedSheet = useMemo(() => {
    if (!selectedProject) {
      return null;
    }

    return (
      selectedProject.sheets?.find(
        (sheet) =>
          sheet.id === selectedSheetId
      ) || null
    );
  }, [
    selectedProject,
    selectedSheetId,
  ]);

  /* =======================================================
     PROJECT CHANGE
  ======================================================= */

  const handleProjectChange = (event) => {
    setSelectedProjectId(
      event.target.value
    );

    setSelectedSheetId("");
    setSaveMessage("");
  };

  /* =======================================================
     SHEET CHANGE
  ======================================================= */

  const handleSheetChange = (event) => {
    setSelectedSheetId(
      event.target.value
    );

    setSaveMessage("");
  };

  /* =======================================================
     FILE VALIDATION
  ======================================================= */

  const validateFile = (file) => {
    const extension =
      getFileExtension(file.name);

    if (
      !SUPPORTED_EXTENSIONS.includes(
        extension
      )
    ) {
      return "Unsupported file format";
    }

    if (file.size > MAX_FILE_SIZE) {
      return "File size exceeds 20 MB";
    }

    if (file.size === 0) {
      return "File is empty";
    }

    return null;
  };

  /* =======================================================
     ADD FILES
  ======================================================= */

  const addFiles = (files) => {
    const incomingFiles =
      Array.from(files || []);

    if (!incomingFiles.length) {
      return;
    }

    const newItems =
      incomingFiles.map((file) => {
        const error =
          validateFile(file);

        return {
          id: createId(),
          file,
          name: file.name,
          size: file.size,
          type: file.type,
          extension:
            getFileExtension(
              file.name
            ),
          status:
            error
              ? "error"
              : "ready",
          error,
        };
      });

    setSelectedFiles((current) => {
      const existingNames =
        new Set(
          current.map(
            (item) => item.name
          )
        );

      const uniqueItems =
        newItems.filter(
          (item) =>
            !existingNames.has(
              item.name
            )
        );

      return [
        ...current,
        ...uniqueItems,
      ];
    });

    setSaveMessage("");
  };

  /* =======================================================
     INPUT CHANGE
  ======================================================= */

  const handleFileChange = (event) => {
    addFiles(
      event.target.files
    );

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

    addFiles(
      event.dataTransfer.files
    );
  };

  /* =======================================================
     REMOVE FILE
  ======================================================= */

  const removeFile = (id) => {
    setSelectedFiles((current) =>
      current.filter(
        (item) => item.id !== id
      )
    );

    setSaveMessage("");
  };

  /* =======================================================
     START EXTRACTION
  ======================================================= */

  const handleStartExtraction = () => {
    setSaveMessage("");

    if (
      !selectedProject ||
      !selectedSheet
    ) {
      setSaveMessage(
        "Select a project and certificate sheet first."
      );

      return;
    }

    const validFiles =
      selectedFiles.filter(
        (item) =>
          item.status === "ready"
      );

    if (!validFiles.length) {
      setSaveMessage(
        "Select at least one valid certificate file."
      );

      return;
    }

    setShowExtractionMode(true);
  };

  /* =======================================================
     EXTRACTION MODE NEXT
  ======================================================= */

  const handleExtractionModeNext = () => {
    setShowExtractionMode(false);

    if (extractionMode === "manual") {
      setShowManualFields(true);
      return;
    }

    startExtraction("ai");
  };

  /* =======================================================
     START PROCESSING

     IMPORTANT:
     No API call here yet.
     This is the frontend integration-ready
     processing state.

     Later:
     POST /api/certificates/upload
     using FormData.
  ======================================================= */

  const startExtraction = (mode) => {
    setShowManualFields(false);
    setShowError(false);
    setShowResult(false);
    setExtractionError("");
    setIsProcessing(true);

    /*
      BACKEND INTEGRATION POINT

      Later the frontend will send:

      FormData:
        - certificate file
        - project/sheet context
        - extraction mode
        - requested fields (manual mode)

      Endpoint:

      POST /api/certificates/upload

      Do NOT add fake extraction data here.
    */

    /*
      Temporary frontend-only completion state.

      This does NOT generate fake OCR/AI data.
      It simply allows the UI workflow to be
      reviewed before backend integration.
    */

    window.setTimeout(() => {
      setIsProcessing(false);

      /*
        Empty result is intentional.
        Real extracted_data will come from backend.
      */

      setExtractionResult({});
      setShowResult(true);
    }, 900);
  };

  /* =======================================================
     MANUAL EXTRACTION
  ======================================================= */

  const handleManualExtract = () => {
    const requestedFields =
      manualFields
        .map((field) =>
          field.trim()
        )
        .filter(Boolean);

    if (!requestedFields.length) {
      return;
    }

    /*
      This array is the exact information
      that will later be sent as requested
      manual fields to the backend.
    */

    startExtraction("manual");
  };

  /* =======================================================
     RETRY
  ======================================================= */

  const handleRetry = () => {
    setShowResult(false);
    setShowError(false);

    startExtraction(
      extractionMode
    );
  };

  /* =======================================================
     SAVE DRAFT
  ======================================================= */

  const handleSave = () => {
    if (
      !selectedProject ||
      !selectedSheet
    ) {
      setSaveMessage(
        "Select a project and certificate sheet first."
      );

      return;
    }

    const validFiles =
      selectedFiles.filter(
        (item) =>
          item.status === "ready"
      );

    const draft = {
      projectId:
        selectedProject.id,

      projectName:
        selectedProject.name,

      sheetId:
        selectedSheet.id,

      sheetName:
        selectedSheet.name,

      files:
        validFiles.map(
          (item) => ({
            name: item.name,
            size: item.size,
            type: item.type,
            extension:
              item.extension,
          })
        ),

      extractionMode,

      requestedFields:
        manualFields
          .map((field) =>
            field.trim()
          )
          .filter(Boolean),

      savedAt:
        new Date().toISOString(),
    };

    try {
      localStorage.setItem(
        UPLOAD_DRAFT_KEY,
        JSON.stringify(draft)
      );

      setSaveMessage(
        "Upload workspace saved locally."
      );
    } catch {
      setSaveMessage(
        "Unable to save the upload workspace locally."
      );
    }
  };

  /* =======================================================
     EXCEL
  ======================================================= */

  const handleDownloadExcel = () => {
    setSaveMessage(
      "Excel export will be connected to the backend export API."
    );
  };

  /* =======================================================
     BACK
  ======================================================= */

  const handleBack = () => {
    window.location.href =
      NAVIGATION_PATHS.projects;
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="akshara-layout upload-page-layout">

      <Sidebar activeKey="uploadCertificates" />

      <div className="main-area upload-main-area">
        <main className="upload-page-content">

          {/* =================================================
              BREADCRUMB
          ================================================= */}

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
                Upload certificate files, choose
                an extraction method, and review
                extracted certificate information.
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
                  onChange={
                    handleProjectChange
                  }
                >
                  <option value="">
                    Select Project
                  </option>

                  {projects.map(
                    (project) => (
                      <option
                        key={project.id}
                        value={project.id}
                      >
                        {project.name}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="context-field">
                <label htmlFor="upload-sheet">
                  Certificate Sheet
                </label>

                <select
                  id="upload-sheet"
                  value={selectedSheetId}
                  onChange={
                    handleSheetChange
                  }
                  disabled={
                    !selectedProject
                  }
                >
                  <option value="">
                    {selectedProject
                      ? "Select Certificate Sheet"
                      : "Select Project First"}
                  </option>

                  {selectedProject?.sheets?.map(
                    (sheet) => (
                      <option
                        key={sheet.id}
                        value={sheet.id}
                      >
                        {sheet.name}
                      </option>
                    )
                  )}
                </select>
              </div>

            </div>

            {!projects.length && (
              <div className="context-empty">
                <AlertCircle size={17} />

                <span>
                  No existing projects are
                  available yet. Create a project
                  and certificate sheet from the
                  Projects page first.
                </span>
              </div>
            )}

          </section>

          {/* =================================================
              SELECTED CONTEXT
          ================================================= */}

          {selectedProject &&
            selectedSheet && (
              <div className="selected-context-bar">

                <div>
                  <span>PROJECT</span>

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
                  Select one or multiple certificate
                  files for extraction.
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

            {/* =================================================
                DROP ZONE
            ================================================= */}

            <div
              className={`upload-drop-zone ${
                isDragging
                  ? "dragging"
                  : ""
              }`}
              onDragOver={
                handleDragOver
              }
              onDragLeave={
                handleDragLeave
              }
              onDrop={
                handleDrop
              }
              onClick={() =>
                fileInputRef.current?.click()
              }
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (
                  event.key ===
                    "Enter" ||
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
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={
                  handleFileChange
                }
                hidden
              />

              <div className="drop-icon">
                <Upload size={27} />
              </div>

              <h3>
                Drag &amp; Drop certificates here
              </h3>

              <p>
                or{" "}
                <strong>
                  click to browse files
                </strong>
              </p>

              <span className="supported-files">
                JPG, JPEG, PNG, PDF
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
                      Review your files before
                      starting extraction.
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
                  {selectedFiles.map(
                    (item) => (
                      <SelectedFileRow
                        key={item.id}
                        item={item}
                        onRemove={
                          removeFile
                        }
                      />
                    )
                  )}
                </div>

                {/* =================================================
                    START EXTRACTION
                ================================================= */}

                <div className="extraction-start-area">

                  <div>
                    <strong>
                      Ready to extract certificate data?
                    </strong>

                    <p>
                      Choose AI or Manual extraction
                      for the selected files.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="primary-action-btn"
                    onClick={
                      handleStartExtraction
                    }
                  >
                    <Brain size={17} />
                    Start Extraction
                  </button>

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
                  AI/OCR processing
                </strong>

                <p>
                  Certificate processing will use
                  the backend OCR and Gemini AI
                  extraction service.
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
                  Structured certificate information
                  will appear here after extraction.
                </p>
              </div>

              <div className="records-actions">

                <button
                  type="button"
                  className="secondary-action-btn"
                  onClick={
                    handleSave
                  }
                >
                  <Save size={16} />
                  Save
                </button>

                <button
                  type="button"
                  className="primary-action-btn"
                  onClick={
                    handleDownloadExcel
                  }
                  disabled
                  title="Connects to backend Excel export"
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
                    <th>
                      Certificate ID /
                      Roll Number
                    </th>
                    <th>
                      Event / Workshop
                    </th>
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
              onClick={
                handleBack
              }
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
                onClick={
                  handleSave
                }
              >
                <Save size={16} />
                Save
              </button>

              <button
                type="button"
                className="primary-action-btn"
                disabled
                onClick={
                  handleDownloadExcel
                }
              >
                <Download size={16} />
                Download Excel
              </button>

            </div>

          </div>

        </main>
      </div>

      {/* =====================================================
          EXTRACTION MODE
      ===================================================== */}

      {showExtractionMode && (
        <ExtractionModeModal
          mode={extractionMode}
          setMode={
            setExtractionMode
          }
          onClose={() =>
            setShowExtractionMode(false)
          }
          onNext={
            handleExtractionModeNext
          }
        />
      )}

      {/* =====================================================
          MANUAL FIELDS
      ===================================================== */}

      {showManualFields && (
        <ManualFieldsModal
          fields={manualFields}
          setFields={
            setManualFields
          }
          onBack={() => {
            setShowManualFields(false);
            setShowExtractionMode(true);
          }}
          onExtract={
            handleManualExtract
          }
          onClose={() =>
            setShowManualFields(false)
          }
        />
      )}

      {/* =====================================================
          PROCESSING
      ===================================================== */}

      {isProcessing && (
        <ProcessingModal
          mode={extractionMode}
          fileCount={
            selectedFiles.filter(
              (item) =>
                item.status === "ready"
            ).length
          }
        />
      )}

      {/* =====================================================
          RESULT
      ===================================================== */}

      {showResult && !isProcessing && (
        <ExtractionResultModal
          result={
            extractionResult
          }
          mode={
            extractionMode
          }
          requestedFields={
            manualFields
              .map((field) =>
                field.trim()
              )
              .filter(Boolean)
          }
          onClose={() =>
            setShowResult(false)
          }
          onRetry={
            handleRetry
          }
          onSave={() => {
            setShowResult(false);

            setSaveMessage(
              "Extraction review saved locally. Backend certificate saving will be connected during integration."
            );
          }}
        />
      )}

      {/* =====================================================
          ERROR
      ===================================================== */}

      {showError && (
        <ExtractionErrorModal
          message={
            extractionError
          }
          onRetry={
            handleRetry
          }
          onClose={() =>
            setShowError(false)
          }
        />
      )}

    </div>
  );
}