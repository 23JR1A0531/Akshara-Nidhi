import React, {
  useMemo,
  useState,
} from "react";

import {
  Search,
  Filter,
  Database,
  Eye,
  Trash2,
} from "lucide-react";

import Sidebar from "../components/Sidebar";

import "./CertificateRecordsPage.css";

export default function CertificateRecordsPage() {
  const [search, setSearch] =
    useState("");

  const [filter, setFilter] =
    useState("All");

  const records = [];

  const filteredRecords =
    useMemo(() => {
      const keyword =
        search.trim().toLowerCase();

      return records.filter((record) => {
        const matchesSearch =
          !keyword ||
          record.name
            .toLowerCase()
            .includes(keyword);

        const matchesFilter =
          filter === "All" ||
          record.status === filter;

        return (
          matchesSearch &&
          matchesFilter
        );
      });
    }, [search, filter]);

  return (
    <div className="records-page-layout">

      <Sidebar />

      <main className="records-page-main">

        <div className="records-page-content">

          <section className="records-page-header">

            <div>
              <span className="records-eyebrow">
                CERTIFICATE DATA
              </span>

              <h1>
                Certificate Records
              </h1>

              <p>
                View and manage extracted certificate information.
              </p>
            </div>

          </section>

          <section className="records-toolbar">

            <div className="records-search">

              <Search size={17} />

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(
                    event.target.value
                  )
                }
                placeholder="Search certificate records..."
              />

            </div>

            <div className="records-filter">

              <Filter size={16} />

              <select
                value={filter}
                onChange={(event) =>
                  setFilter(
                    event.target.value
                  )
                }
              >
                <option value="All">
                  All Status
                </option>

                <option value="Processed">
                  Processed
                </option>

                <option value="Pending">
                  Pending
                </option>

                <option value="Failed">
                  Failed
                </option>
              </select>

            </div>

          </section>

          <section className="records-table-card">

            {filteredRecords.length === 0 ? (
              <div className="records-page-empty">

                <div className="records-page-empty-icon">
                  <Database size={28} />
                </div>

                <h2>
                  No certificate records yet
                </h2>

                <p>
                  Certificate records will appear here
                  after backend OCR/data extraction is connected.
                </p>

              </div>
            ) : (
              <div className="records-table-scroll">

                <table>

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

                    {filteredRecords.map(
                      (record) => (
                        <tr key={record.id}>

                          <td>
                            {record.name}
                          </td>

                          <td>
                            {record.certificateId}
                          </td>

                          <td>
                            {record.event}
                          </td>

                          <td>
                            {record.date}
                          </td>

                          <td>
                            {record.department}
                          </td>

                          <td>
                            {record.status}
                          </td>

                          <td>
                            <div className="record-actions">

                              <button
                                type="button"
                                title="View"
                              >
                                <Eye size={16} />
                              </button>

                              <button
                                type="button"
                                title="Delete"
                              >
                                <Trash2 size={16} />
                              </button>

                            </div>
                          </td>

                        </tr>
                      )
                    )}

                  </tbody>

                </table>

              </div>
            )}

          </section>

        </div>

      </main>

    </div>
  );
}