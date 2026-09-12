import React, { useMemo, useState } from "react";
import Sidebar from "../components/Sidebar";
import {
  CERTIFICATES_KEY,
  navigate,
  readJson,
  writeJson,
} from "../lib/store";
import {
  RefreshCw,
} from "lucide-react";
import "./CertificateRecordsPage.css";

function getStatusClass(status) {
  return String(status || "Pending Review")
    .toLowerCase()
    .replace(/\s+/g, "-");
}

function normalizeFields(record) {
  if (
    record?.extracted_data &&
    typeof record.extracted_data === "object"
  ) {
    return record.extracted_data;
  }

  if (
    record?.fields &&
    typeof record.fields === "object"
  ) {
    return record.fields;
  }

  return {};
}

function getRecordStatus(record) {
  return record?.status || "Pending Review";
}

function getDisplayFileName(record) {
  return (
    record?.fileName ||
    record?.filename ||
    "Certificate file"
  );
}

function getFieldValue(fields, possibleNames) {
  for (const name of possibleNames) {
    if (
      fields?.[name] !== undefined &&
      fields?.[name] !== null &&
      String(fields[name]).trim() !== ""
    ) {
      return String(fields[name]);
    }
  }

  return "—";
}

export default function CertificateRecordsPage() {
  const [records, setRecords] = useState(() =>
    readJson(CERTIFICATES_KEY, [])
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState("All Status");

  const [selectedRecord, setSelectedRecord] =
    useState(null);

  const [deleteId, setDeleteId] = useState(null);

  const filteredRecords = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return records.filter((record) => {
      const fields = normalizeFields(record);

      const searchableValues = [
        getDisplayFileName(record),
        record?.projectName,
        record?.sheetName,
        ...Object.entries(fields).flatMap(
          ([key, value]) => [key, value]
        ),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !searchText ||
        searchableValues.includes(searchText);

      const recordStatus = getRecordStatus(record);

      const matchesStatus =
        statusFilter === "All Status" ||
        recordStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [records, search, statusFilter]);

  const updateRecordStatus = (recordId) => {
    const currentRecord = records.find(
      (record) => record.id === recordId
    );

    if (!currentRecord) return;

    const currentStatus =
      getRecordStatus(currentRecord);

    const nextStatus =
      currentStatus === "Processed"
        ? "Pending Review"
        : "Processed";

    const updatedRecords = records.map(
      (record) =>
        record.id === recordId
          ? {
              ...record,
              status: nextStatus,
            }
          : record
    );

    setRecords(updatedRecords);
    writeJson(
      CERTIFICATES_KEY,
      updatedRecords
    );

    if (
      selectedRecord?.id === recordId
    ) {
      setSelectedRecord({
        ...currentRecord,
        status: nextStatus,
      });
    }
  };

  const deleteRecord = () => {
    if (!deleteId) return;

    const updatedRecords = records.filter(
      (record) => record.id !== deleteId
    );

    setRecords(updatedRecords);
    writeJson(
      CERTIFICATES_KEY,
      updatedRecords
    );

    setDeleteId(null);
    setSelectedRecord(null);
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All Status");
  };

  const handleDownloadExcel = () => {
    alert(
      "Excel export will be connected to the backend export API during backend integration."
    );
  };

  return (
    <div className="records-layout">
      <Sidebar />

      <main className="records-page-main">

        {/* HEADER */}
        <header className="page-header records-page-header">
          <div>
            <p className="eyebrow">
              CERTIFICATE DATA
            </p>

            <h1>Certificate Records</h1>

            <p className="page-subtitle">
              Review and manage extracted certificate information.
            </p>
          </div>

          <button
            className="secondary-btn"
            onClick={() =>
              navigate("/upload-certificates")
            }
          >
            Upload Certificates
          </button>
        </header>

        {/* FILTER AREA */}
        <section className="records-filter-card">

          <div className="records-filter-heading">
            <div>
              <p className="section-label">
                RECORD SEARCH
              </p>

              <h2>
                Find Certificate Records
              </h2>
            </div>

            <span className="records-count-badge">
              {filteredRecords.length}{" "}
              {filteredRecords.length === 1
                ? "record"
                : "records"}
            </span>
          </div>

          <div className="records-toolbar">

            <div className="search-field">
              <span className="search-icon">
                ⌕
              </span>

              <input
                type="text"
                placeholder="Search file name or extracted certificate data..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              <option>All Status</option>
              <option>Pending Review</option>
              <option>Processed</option>
              <option>Failed</option>
            </select>

            {(search ||
              statusFilter !== "All Status") && (
              <button
                className="clear-filter-btn"
                onClick={clearFilters}
              >
                Clear
              </button>
            )}

          </div>
        </section>

        {/* RECORDS */}
        {filteredRecords.length === 0 ? (

          <section className="records-empty">

            <div className="empty-icon">
              ▤
            </div>

            <h2>
              No certificate records yet.
            </h2>

            <p>
              Uploaded certificates and extracted data
              will appear here after processing.
            </p>

            {records.length === 0 && (
              <button
                className="primary-btn"
                onClick={() =>
                  navigate("/upload-certificates")
                }
              >
                Upload Certificates
              </button>
            )}

          </section>

        ) : (

          <section className="records-table-card">

            <div className="records-table-header">

              <div>
                <p className="section-label">
                  CERTIFICATE RECORDS
                </p>

                <h2>
                  Processed Certificates
                </h2>
              </div>

              <button
                className="secondary-btn"
                onClick={handleDownloadExcel}
              >
                Download Excel
              </button>

            </div>

            <div className="table-wrap">

              <table className="records-table">

                <thead>
                  <tr>
                    <th>Certificate File</th>
                    <th>Project</th>
                    <th>Sheet</th>
                    <th>Primary Information</th>
                    <th>Fields</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {filteredRecords.map((record) => {

                    const fields =
                      normalizeFields(record);

                    const fieldEntries =
                      Object.entries(fields);

                    const primaryName =
                      getFieldValue(fields, [
                        "Name",
                        "name",
                        "recipient_name",
                        "Recipient Name",
                      ]);

                    const secondaryValue =
                      getFieldValue(fields, [
                        "Roll Number",
                        "roll_number",
                        "Certificate ID",
                        "certificate_id",
                      ]);

                    const status =
                      getRecordStatus(record);

                    return (
                      <tr key={record.id}>

                        <td>
                          <div className="file-cell">

                            <div className="file-icon">
                              ▧
                            </div>

                            <div>
                              <strong>
                                {getDisplayFileName(
                                  record
                                )}
                              </strong>

                              {record.fileType && (
                                <span>
                                  {record.fileType}
                                </span>
                              )}
                            </div>

                          </div>
                        </td>

                        <td>
                          <span className="context-value">
                            {record.projectName || "—"}
                          </span>
                        </td>

                        <td>
                          <span className="context-value">
                            {record.sheetName || "—"}
                          </span>
                        </td>

                        <td>
                          <div className="primary-info-cell">

                            <strong>
                              {primaryName}
                            </strong>

                            <span>
                              {secondaryValue}
                            </span>

                          </div>
                        </td>

                        <td>
                          <span className="field-count">
                            {fieldEntries.length}{" "}
                            {fieldEntries.length === 1
                              ? "field"
                              : "fields"}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`status-badge ${getStatusClass(
                              status
                            )}`}
                          >
                            {status}
                          </span>
                        </td>

                        <td>
                          <div className="record-actions">

                            <button
                              className="status-btn"
                              onClick={() =>
                                updateRecordStatus(
                                  record.id
                                )
                              }
                              title="Change status"
                            >
                              <RefreshCw size={14} />
                              Status
                            </button>

                            <button
                              className="view-btn"
                              onClick={() =>
                                setSelectedRecord(
                                  record
                                )
                              }
                            >
                              View
                            </button>

                            <button
                              className="delete-link"
                              onClick={() =>
                                setDeleteId(
                                  record.id
                                )
                              }
                            >
                              Delete
                            </button>

                          </div>
                        </td>

                      </tr>
                    );
                  })}

                </tbody>
              </table>

            </div>
          </section>
        )}

        {/* FOOTER */}
        <div className="records-footer">

          <span>
            Showing {filteredRecords.length} of{" "}
            {records.length} certificate records
          </span>

          <button
            className="secondary-btn"
            onClick={handleDownloadExcel}
            disabled={records.length === 0}
          >
            Download Excel
          </button>

        </div>

        {/* DETAILS MODAL */}
        {selectedRecord && (

          <div
            className="modal-backdrop"
            onClick={() =>
              setSelectedRecord(null)
            }
          >

            <div
              className="details-card"
              onClick={(event) =>
                event.stopPropagation()
              }
            >

              <div className="modal-head">

                <div>

                  <p className="eyebrow">
                    CERTIFICATE DETAILS
                  </p>

                  <h2>
                    {getDisplayFileName(
                      selectedRecord
                    )}
                  </h2>

                  <p className="modal-subtitle">
                    {selectedRecord.projectName ||
                      "Project"}

                    {selectedRecord.sheetName
                      ? ` • ${selectedRecord.sheetName}`
                      : ""}
                  </p>

                </div>

                <button
                  className="modal-close"
                  onClick={() =>
                    setSelectedRecord(null)
                  }
                >
                  ×
                </button>

              </div>

              <div className="detail-meta">

                <div>
                  <span>Status</span>

                  <strong>
                    <span
                      className={`status-badge ${getStatusClass(
                        getRecordStatus(
                          selectedRecord
                        )
                      )}`}
                    >
                      {getRecordStatus(
                        selectedRecord
                      )}
                    </span>
                  </strong>
                </div>

                <div>
                  <span>
                    Extracted Fields
                  </span>

                  <strong>
                    {
                      Object.keys(
                        normalizeFields(
                          selectedRecord
                        )
                      ).length
                    }
                  </strong>
                </div>

              </div>

              <div className="dynamic-data-section">

                <div className="dynamic-data-heading">

                  <p className="section-label">
                    EXTRACTED DATA
                  </p>

                  <span>
                    Dynamic certificate fields
                  </span>

                </div>

                {Object.entries(
                  normalizeFields(
                    selectedRecord
                  )
                ).length === 0 ? (

                  <div className="no-extracted-data">
                    No extracted data available for
                    this record.
                  </div>

                ) : (

                  <div className="details-grid">

                    {Object.entries(
                      normalizeFields(
                        selectedRecord
                      )
                    ).map(([key, value]) => (

                      <div
                        className="detail-field"
                        key={key}
                      >

                        <span>
                          {key}
                        </span>

                        <strong>
                          {value === null ||
                          value === undefined ||
                          String(value).trim() === ""
                            ? "—"
                            : String(value)}
                        </strong>

                      </div>

                    ))}

                  </div>
                )}

              </div>

              <div className="modal-actions">

                <button
                  className="secondary-btn"
                  onClick={() =>
                    updateRecordStatus(
                      selectedRecord.id
                    )
                  }
                >
                  <RefreshCw size={14} />
                  Change Status
                </button>

                <button
                  className="danger-btn"
                  onClick={() =>
                    setDeleteId(
                      selectedRecord.id
                    )
                  }
                >
                  Delete Record
                </button>

              </div>

            </div>

          </div>
        )}

        {/* DELETE CONFIRMATION */}
        {deleteId && (

          <div
            className="modal-backdrop"
            onClick={() =>
              setDeleteId(null)
            }
          >

            <div
              className="confirm-card"
              onClick={(event) =>
                event.stopPropagation()
              }
            >

              <div className="confirm-icon">
                !
              </div>

              <h2>
                Delete certificate record?
              </h2>

              <p>
                This will remove the saved frontend
                record from this workspace.
              </p>

              <div className="confirm-actions">

                <button
                  className="secondary-btn"
                  onClick={() =>
                    setDeleteId(null)
                  }
                >
                  Cancel
                </button>

                <button
                  className="danger-btn"
                  onClick={deleteRecord}
                >
                  Delete Record
                </button>

              </div>

            </div>

          </div>
        )}

      </main>
    </div>
  );
}