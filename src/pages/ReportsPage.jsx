import React from "react";

import {
  BarChart3,
  FileText,
  Upload,
} from "lucide-react";

import Sidebar from "../components/Sidebar";

import "./ReportsPage.css";

export default function ReportsPage() {
  const goToUpload = () => {
    window.location.href = "/upload-certificates";
  };

  return (
    <div className="reports-page-layout">

      <Sidebar />

      <main className="reports-main">

        <div className="reports-content">

          {/* Header */}
          <section className="reports-header">

            <div>

              <span className="reports-eyebrow">
                ANALYTICS
              </span>

              <h1>
                Reports
              </h1>

              <p>
                Overview and analysis of certificate
                processing activity in your workspace.
              </p>

            </div>

          </section>


          {/* Main Report Panel */}
          <section className="report-panel">

            <div className="report-panel-heading">

              <div className="report-chart-icon">
                <BarChart3 size={20} />
              </div>

              <div>

                <h2>
                  Certificate Processing Reports
                </h2>

                <p>
                  Detailed reports will be generated
                  from processed certificate data.
                </p>

              </div>

            </div>


            {/* Empty State */}
            <div className="report-empty">

              <div className="report-empty-icon">
                <FileText size={28} />
              </div>

              <h3>
                No report data available
              </h3>

              <p>
                Upload and process certificates to
                generate report data. Detailed analytics
                will be available once certificate
                processing data is connected.
              </p>

              <button
                type="button"
                className="report-upload-button"
                onClick={goToUpload}
              >
                <Upload size={16} />
                Upload Certificates
              </button>

            </div>

          </section>

        </div>

      </main>

    </div>
  );
}