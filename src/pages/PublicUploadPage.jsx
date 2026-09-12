import React, { useState } from "react";
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import "./PublicUploadPage.css";

export default function PublicUploadPage() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("");

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    const allowedTypes = [
      "application/pdf",
      "image/png",
      "image/jpeg",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setFile(null);
      setStatus("invalid");
      return;
    }

    if (selectedFile.size > 20 * 1024 * 1024) {
      setFile(null);
      setStatus("large");
      return;
    }

    setFile(selectedFile);
    setStatus("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!file) {
      setStatus("required");
      return;
    }

    setStatus("success");
  };

  return (
    <div className="public-upload-page">
      <div className="public-upload-card">

        <div className="public-upload-brand">
          <div className="public-upload-brand-icon">
            <FileText size={22} />
          </div>

          <div>
            <h1>Akshara Nidhi</h1>
            <span>Certificate Intelligence</span>
          </div>
        </div>

        <div className="public-upload-heading">
          <span className="public-upload-eyebrow">
            CERTIFICATE SUBMISSION
          </span>

          <h2>Upload Certificate</h2>

          <p>
            Upload your certificate using this secure submission link.
          </p>
        </div>

        <form onSubmit={handleSubmit}>

          <label className="public-file-upload">
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={handleFileChange}
            />

            <div className="public-upload-icon">
              <Upload size={25} />
            </div>

            <strong>
              {file ? file.name : "Choose a certificate"}
            </strong>

            <span>
              PDF, PNG, JPG or JPEG · Maximum 20 MB
            </span>
          </label>

          {status === "invalid" && (
            <div className="public-upload-message error">
              <AlertCircle size={17} />
              Only PDF, PNG, JPG and JPEG files are allowed.
            </div>
          )}

          {status === "large" && (
            <div className="public-upload-message error">
              <AlertCircle size={17} />
              File size must not exceed 20 MB.
            </div>
          )}

          {status === "required" && (
            <div className="public-upload-message error">
              <AlertCircle size={17} />
              Please select a certificate first.
            </div>
          )}

          {status === "success" && (
            <div className="public-upload-message success">
              <CheckCircle2 size={17} />
              Certificate selected successfully.
            </div>
          )}

          <button
            type="submit"
            className="public-upload-submit"
            disabled={!file}
          >
            <Upload size={17} />
            Submit Certificate
          </button>

        </form>

        <div className="public-upload-footer">
          Secure certificate submission
        </div>

      </div>
    </div>
  );
}