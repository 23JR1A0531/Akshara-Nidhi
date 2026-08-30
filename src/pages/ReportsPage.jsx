import React, {
  useMemo,
} from "react";

import {
  FileText,
  CheckCircle2,
  Clock3,
  AlertTriangle,
  BarChart3,
} from "lucide-react";

import Sidebar from "../components/Sidebar";

import "./ReportsPage.css";

const STORAGE_KEY =
  "akshara_nidhi_projects";

function readProjects() {
  try {
    const saved =
      localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return [];
    }

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed)
      ? parsed
      : [];
  } catch {
    return [];
  }
}

export default function ReportsPage() {
  const projects = useMemo(
    readProjects,
    []
  );

  const statistics = useMemo(() => {
    let certificates = 0;
    let processed = 0;
    let pending = 0;
    let failed = 0;

    projects.forEach((project) => {
      (project.sheets || []).forEach(
        (sheet) => {
          certificates += Number(
            sheet.certificates || 0
          );

          processed += Number(
            sheet.processed || 0
          );

          pending += Number(
            sheet.pending || 0
          );
        }
      );
    });

    return {
      certificates,
      processed,
      pending,
      failed,
    };
  }, [projects]);

  const cards = [
    {
      title: "Total Certificates",
      value: statistics.certificates,
      icon: FileText,
      type: "blue",
    },
    {
      title: "Processed Certificates",
      value: statistics.processed,
      icon: CheckCircle2,
      type: "green",
    },
    {
      title: "Pending Certificates",
      value: statistics.pending,
      icon: Clock3,
      type: "gold",
    },
    {
      title: "Failed Certificates",
      value: statistics.failed,
      icon: AlertTriangle,
      type: "orange",
    },
  ];

  return (
    <div className="reports-page-layout">

      <Sidebar />

      <main className="reports-main">

        <div className="reports-content">

          <section className="reports-header">

            <div>

              <span className="reports-eyebrow">
                ANALYTICS
              </span>

              <h1>
                Reports
              </h1>

              <p>
                Overview of certificate processing
                activity in your workspace.
              </p>

            </div>

          </section>

          <section className="report-stat-grid">

            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <article
                  className="report-stat-card"
                  key={card.title}
                >

                  <div
                    className={`report-stat-icon ${card.type}`}
                  >
                    <Icon size={21} />
                  </div>

                  <div>
                    <span>
                      {card.title}
                    </span>

                    <strong>
                      {card.value}
                    </strong>
                  </div>

                </article>
              );
            })}

          </section>

          <section className="report-panel">

            <div className="report-panel-heading">

              <div className="report-chart-icon">
                <BarChart3 size={20} />
              </div>

              <div>

                <h2>
                  Certificate Processing Overview
                </h2>

                <p>
                  Charts and detailed analytics will
                  be populated from backend data later.
                </p>

              </div>

            </div>

            <div className="report-empty">

              <BarChart3 size={28} />

              <h3>
                No report data available
              </h3>

              <p>
                Connect the certificate extraction
                backend to generate detailed reports.
              </p>

            </div>

          </section>

        </div>

      </main>

    </div>
  );
}