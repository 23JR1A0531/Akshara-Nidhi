import { useState } from "react";
import {
  Upload,
  FileText,
  X,
  ArrowLeft,
  FolderKanban,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import "./UploadCertificatesPage.css";

export default function UploadCertificatesPage() {
  const [files, setFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];

  const addFiles = (selectedFiles) => {
    const newFiles = Array.from(selectedFiles)
      .filter((file) => allowedTypes.includes(file.type))
      .map((file) => ({
        id: `${file.name}-${file.lastModified}-${Math.random()}`,
        file,
        status: "Uploading",
      }));

    setFiles((current) => [...current, ...newFiles]);

    setTimeout(() => {
      setFiles((current) =>
        current.map((item) =>
          newFiles.some((newFile) => newFile.id === item.id)
            ? {
                ...item,
                status: "Processing",
              }
            : item
        )
      );
    }, 700);
  };

  const handleFileInput = (event) => {
    addFiles(event.target.files);
    event.target.value = "";
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);

    addFiles(event.dataTransfer.files);
  };

  const removeFile = (id) => {
    setFiles((current) =>
      current.filter((item) => item.id !== id)
    );
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="upload-page-layout">
      <Sidebar />

      <main className="upload-main">
        <div className="upload-page-header">
          <div>
            <p className="upload-page-label">
              CERTIFICATES
            </p>

            <h1>
              Upload Certificates
            </h1>

            <p>
              Upload certificate files for processing and
              structured data extraction.
            </p>
          </div>
        </div>

        <div className="upload-breadcrumb">
          <span>Projects</span>
          <span>/</span>
          <span>Project Name</span>
          <span>/</span>
          <span>Sheet Name</span>
          <span>/</span>
          <strong>Upload Certificates</strong>
        </div>

        <section className="upload-context-card">
          <div className="context-item">
            <div className="context-icon">
              <FolderKanban size={18} />
            </div>

            <div>
              <span>Project</span>
              <strong>Project Name</strong>
            </div>
          </div>

          <div className="context-divider"></div>

          <div className="context-item">
            <div className="context-icon">
              <FileText size={18} />
            </div>

            <div>
              <span>Certificate Sheet</span>
              <strong>Sheet Name</strong>
            </div>
          </div>
        </section>

        <section className="upload-card">
          <div className="section-heading">
            <div>
              <h2>
                Upload certificate files
              </h2>

              <p>
                Drag and drop files here or browse from
                your computer.
              </p>
            </div>
          </div>

          <label
            className={`drop-zone ${
              isDragging ? "dragging" : ""
            }`}
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            <input
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
              onChange={handleFileInput}
            />

            <div className="drop-icon">
              <Upload size={25} />
            </div>

            <h3>
              Drag & Drop certificates here
            </h3>

            <p>
              or <span>click to browse</span>
            </p>

            <small>
              JPG, JPEG, PNG, PDF, DOC and DOCX
            </small>
          </label>

          {files.length > 0 && (
            <div className="selected-files">
              <div className="files-heading">
                <h3>
                  Selected Files
                </h3>

                <span>
                  {files.length} file
                  {files.length !== 1 ? "s" : ""}
                </span>
              </div>

              <div className="file-list">
                {files.map((item) => (
                  <div
                    className="file-item"
                    key={item.id}
                  >
                    <div className="file-icon">
                      <FileText size={18} />
                    </div>

                    <div className="file-details">
                      <strong>
                        {item.file.name}
                      </strong>

                      <span>
                        {item.file.type || "File"} •{" "}
                        {formatSize(item.file.size)}
                      </span>
                    </div>

                    <span
                      className={`file-status ${item.status.toLowerCase()}`}
                    >
                      {item.status}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        removeFile(item.id)
                      }
                      aria-label="Remove file"
                    >
                      <X size={17} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="certificate-workspace">
          <div className="workspace-header">
            <div>
              <p className="workspace-label">
                DATA WORKSPACE
              </p>

              <h2>
                Certificate Data
              </h2>

              <p>
                Extracted certificate information will
                appear here after processing.
              </p>
            </div>

            <button
              type="button"
              className="back-button"
              onClick={() =>
                window.history.back()
              }
            >
              <ArrowLeft size={16} />
              Back
            </button>
          </div>

          <div className="empty-workspace">
            <div className="empty-icon">
              <FileText size={25} />
            </div>

            <h3>
              No certificate records yet.
            </h3>

            <p>
              Upload certificates to begin extracting
              structured certificate information.
            </p>
          </div>

          <div className="workspace-footer">
            <button
              type="button"
              className="save-button"
              disabled
            >
              Save
            </button>

            <button
              type="button"
              className="excel-button"
              disabled
            >
              Download Excel
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}