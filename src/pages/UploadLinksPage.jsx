import React, { useEffect, useState } from "react";

import {
  Link2,
  Plus,
  Copy,
  Trash2,
  ExternalLink,
  FileText,
  X,
} from "lucide-react";

import Sidebar from "../components/Sidebar";

import "./UploadLinksPage.css";

const API_BASE_URL = "http://127.0.0.1:5000";

export default function UploadLinksPage() {
  const params = new URLSearchParams(window.location.search);

  const projectId = params.get("projectId");
  const sheetId = params.get("sheetId");

  const [uploadLinks, setUploadLinks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deactivatingId, setDeactivatingId] = useState(null);

  const [error, setError] = useState("");

  const [showCreateModal, setShowCreateModal] =
    useState(false);

  const [createdLink, setCreatedLink] = useState(null);

  const [createdBy, setCreatedBy] = useState("");

  useEffect(() => {
    const storedUserId =
      localStorage.getItem("user_id");

    setCreatedBy(storedUserId || "");
  }, []);

  const getToken = () => {
    return (
      localStorage.getItem("token") ||
      localStorage.getItem("access_token") ||
      localStorage.getItem("akshara_nidhi_token") ||
      ""
    );
  };

  const getAuthHeaders = () => {
    const token = getToken();

    return token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {};
  };

  const getErrorMessage = async (response) => {
    try {
      const data = await response.json();

      return (
        data?.message ||
        data?.error ||
        `Request failed with status ${response.status}`
      );
    } catch {
      return `Request failed with status ${response.status}`;
    }
  };

  const loadUploadLinks = async () => {
    if (!projectId) {
      setError("Project ID is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/projects/${projectId}/upload-links`
      );

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response)
        );
      }

      const data = await response.json();

      setUploadLinks(
        Array.isArray(data?.upload_links)
          ? data.upload_links
          : []
      );
    } catch (err) {
      setError(
        err.message || "Failed to load upload links."
      );
      setUploadLinks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUploadLinks();
  }, [projectId]);

  const openCreateModal = () => {
    setError("");
    setCreatedLink(null);
    setShowCreateModal(true);
  };

  const closeCreateModal = () => {
    if (creating) return;

    setShowCreateModal(false);
    setCreatedLink(null);
  };

  const handleCreateLink = async (event) => {
    event.preventDefault();

    if (!projectId || !sheetId) {
      setError(
        "Project ID and Sheet ID are required."
      );
      return;
    }

    if (!createdBy) {
      setError(
        "User ID is missing. Please log in again."
      );
      return;
    }

    setCreating(true);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/projects/${projectId}/sheets/${sheetId}/upload-links`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...getAuthHeaders(),
          },
          body: JSON.stringify({
            created_by: Number(createdBy),
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response)
        );
      }

      const data = await response.json();

      setCreatedLink(data);

      await loadUploadLinks();
    } catch (err) {
      setError(
        err.message || "Failed to create upload link."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleDeactivateLink = async (linkId) => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this upload link?"
    );

    if (!confirmed) return;

    setDeactivatingId(linkId);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/upload-links/${linkId}`,
        {
          method: "DELETE",
          headers: {
            ...getAuthHeaders(),
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response)
        );
      }

      await loadUploadLinks();
    } catch (err) {
      setError(
        err.message ||
          "Failed to deactivate upload link."
      );
    } finally {
      setDeactivatingId(null);
    }
  };

  const getUploadUrl = (link) => {
    if (link?.upload_url) {
      return link.upload_url;
    }

    if (link?.token) {
      return `${API_BASE_URL}/upload/${link.token}`;
    }

    return "";
  };

  const handleCopy = async (link) => {
    const url = getUploadUrl(link);

    if (!url) {
      window.alert("Upload URL is not available.");
      return;
    }

    try {
      await navigator.clipboard.writeText(url);
      window.alert("Upload link copied.");
    } catch {
      window.prompt(
        "Copy this upload link:",
        url
      );
    }
  };

  const handleOpen = (link) => {
    const url = getUploadUrl(link);

    if (!url) {
      window.alert("Upload URL is not available.");
      return;
    }

    window.open(url, "_blank", "noopener,noreferrer");
  };

  const getLinkId = (link) => {
    return link?.id ?? link?.link_id;
  };

  return (
    <div className="upload-links-layout">

      <Sidebar />

      <main className="upload-links-main">

        <div className="upload-links-content">

          {/* Header */}
          <section className="upload-links-header">

            <div>
              <span className="upload-links-eyebrow">
                SHARING
              </span>

              <h1>
                Upload Links
              </h1>

              <p>
                Create and manage certificate upload
                links for individual project sheets.
              </p>
            </div>

            <button
              type="button"
              className="create-upload-link-button"
              onClick={openCreateModal}
            >
              <Plus size={17} />
              Create Upload Link
            </button>

          </section>


          {/* Error */}
          {error && (
            <div className="upload-links-error">
              {error}
            </div>
          )}


          {/* Created Link */}
          {createdLink && (
            <section className="created-upload-link-panel">

              <div>
                <strong>
                  Upload link created successfully
                </strong>

                <p>
                  {createdLink.upload_url}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  handleCopy(createdLink)
                }
              >
                <Copy size={16} />
                Copy
              </button>

            </section>
          )}


          {/* Links */}
          <section className="upload-links-panel">

            <div className="upload-links-panel-heading">

              <div className="upload-links-title-icon">
                <Link2 size={20} />
              </div>

              <div>
                <h2>
                  Upload Links
                </h2>

                <p>
                  Manage shareable links for certificate
                  submissions.
                </p>
              </div>

            </div>


            {loading ? (

              <div className="upload-links-empty">

                <div className="upload-links-empty-icon">
                  <Link2 size={28} />
                </div>

                <h3>
                  Loading upload links...
                </h3>

              </div>

            ) : uploadLinks.length === 0 ? (

              <div className="upload-links-empty">

                <div className="upload-links-empty-icon">
                  <Link2 size={28} />
                </div>

                <h3>
                  No upload links yet
                </h3>

                <p>
                  Create an upload link for a project
                  sheet to allow certificates to be
                  submitted through a shareable link.
                </p>

                <button
                  type="button"
                  className="empty-create-button"
                  onClick={openCreateModal}
                >
                  <Plus size={16} />
                  Create Upload Link
                </button>

              </div>

            ) : (

              <div className="upload-links-list">

                {uploadLinks.map((link) => {

                  const linkId = getLinkId(link);
                  const uploadUrl =
                    getUploadUrl(link);

                  const isActive =
                    link?.is_active === true;

                  return (
                    <article
                      className="upload-link-card"
                      key={linkId}
                    >

                      <div className="upload-link-card-main">

                        <div className="upload-link-icon">
                          <FileText size={20} />
                        </div>

                        <div className="upload-link-info">

                          <h3>
                            Upload Link
                          </h3>

                          <p>
                            Project ID:{" "}
                            {link?.project_id ??
                              projectId}
                            {" / "}
                            Sheet ID:{" "}
                            {link?.sheet_id ??
                              sheetId}
                          </p>

                          <div className="upload-link-url">
                            {uploadUrl ||
                              "Upload URL unavailable"}
                          </div>

                          {link?.expires_at && (
                            <small>
                              Expires:{" "}
                              {link.expires_at}
                            </small>
                          )}

                        </div>

                      </div>


                      <div className="upload-link-actions">

                        <span
                          className={`upload-link-status ${
                            isActive
                              ? ""
                              : "inactive"
                          }`}
                        >
                          {isActive
                            ? "Active"
                            : "Inactive"}
                        </span>

                        {isActive && (
                          <>
                            <button
                              type="button"
                              title="Copy link"
                              onClick={() =>
                                handleCopy(link)
                              }
                            >
                              <Copy size={16} />
                            </button>

                            <button
                              type="button"
                              title="Open link"
                              onClick={() =>
                                handleOpen(link)
                              }
                            >
                              <ExternalLink size={16} />
                            </button>

                            <button
                              type="button"
                              title="Deactivate link"
                              className="delete-link-button"
                              disabled={
                                deactivatingId ===
                                linkId
                              }
                              onClick={() =>
                                handleDeactivateLink(
                                  linkId
                                )
                              }
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}

                      </div>

                    </article>
                  );
                })}

              </div>

            )}

          </section>

        </div>

      </main>


      {/* Create Link Modal */}
      {showCreateModal && (

        <div
          className="upload-link-modal-overlay"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget
            ) {
              closeCreateModal();
            }
          }}
        >

          <div className="upload-link-modal">

            <div className="upload-link-modal-header">

              <div>
                <span>
                  CREATE
                </span>

                <h2>
                  Create Upload Link
                </h2>
              </div>

              <button
                type="button"
                className="modal-close-button"
                onClick={closeCreateModal}
                disabled={creating}
              >
                <X size={19} />
              </button>

            </div>


            <form
              onSubmit={handleCreateLink}
              className="upload-link-form"
            >

              <div className="form-field">

                <label>
                  Project ID
                </label>

                <input
                  type="text"
                  value={projectId || ""}
                  readOnly
                />

              </div>


              <div className="form-field">

                <label>
                  Sheet ID
                </label>

                <input
                  type="text"
                  value={sheetId || ""}
                  readOnly
                />

              </div>


              <div className="upload-link-form-note">

                <Link2 size={16} />

                <p>
                  This link will be associated with
                  the selected project and sheet.
                </p>

              </div>


              <div className="upload-link-modal-actions">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={closeCreateModal}
                  disabled={creating}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="submit-create-button"
                  disabled={
                    creating ||
                    !projectId ||
                    !sheetId ||
                    !createdBy
                  }
                >
                  <Plus size={16} />

                  {creating
                    ? "Creating..."
                    : "Create Link"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}