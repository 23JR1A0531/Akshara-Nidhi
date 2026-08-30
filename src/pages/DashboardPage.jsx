import {
  FolderKanban,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Upload,
  Files,
  Plus,
  Download,
  Search,
  Bell,
  ChevronDown,
  ArrowRight,
  FileCheck2,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import "../DashboardPage.css";

function Topbar() {
  return (
    <header className="topbar">

      <div className="welcome-area">

        <p className="welcome-small">
          ADMINISTRATOR
        </p>

        <h1>
          Welcome back, Admin
        </h1>

        <p className="welcome-description">
          Manage your certificate projects and records
          from one central workspace.
        </p>

      </div>

      <div className="topbar-actions">

        <div className="search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search..."
          />

          <span className="shortcut">
            Ctrl K
          </span>
        </div>

        <button
          className="notification"
          type="button"
        >
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <button
          className="profile"
          type="button"
        >
          <div className="avatar">
            A
          </div>

          <div className="profile-info">
            <strong>Admin</strong>
            <span>Administrator</span>
          </div>

          <ChevronDown size={17} />
        </button>

      </div>

    </header>
  );
}

function StatCard({
  title,
  value,
  icon,
  description,
  type,
}) {
  return (
    <div className="stat-card">

      <div className={`stat-icon ${type}`}>
        {icon}
      </div>

      <div className="stat-content">

        <p>{title}</p>

        <h2>{value}</h2>

        <span className="stat-description">
          {description}
        </span>

      </div>

    </div>
  );
}

function QuickActions() {
  const actions = [
    {
      title: "Upload Certificate",
      description: "Upload a single certificate",
      icon: Upload,
      type: "primary",
      path: "/upload-certificates",
    },
    {
      title: "Bulk Upload",
      description: "Upload multiple certificates",
      icon: Files,
      type: "blue",
      path: "/upload-certificates",
    },
    {
      title: "Create Project",
      description: "Create a new project",
      icon: Plus,
      type: "gold",
      path: "/projects",
    },
    {
      title: "View Certificates",
      description: "Browse certificate records",
      icon: FileText,
      type: "white",
      path: "/certificate-records",
    },
    {
      title: "Download Excel",
      description: "Export certificate data",
      icon: Download,
      type: "white",
      path: "/certificate-records",
    },
  ];

  return (
    <section className="dashboard-card quick-actions-card">

      <div className="quick-header">
        <div>

          <div className="section-title-row">

            <div className="section-title-icon">
              <ArrowRight size={17} />
            </div>

            <h3>
              Quick Actions
            </h3>

          </div>

          <p>
            Start common certificate and project operations
          </p>

        </div>
      </div>

      <div className="quick-grid">

        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <button
              key={action.title}
              className={`quick-action ${action.type}`}
              type="button"
              onClick={() =>
                (window.location.href = action.path)
              }
            >

              <div className="quick-icon">
                <Icon size={21} />
              </div>

              <div className="quick-content">

                <strong>
                  {action.title}
                </strong>

                <span>
                  {action.description}
                </span>

              </div>

              <ArrowRight
                size={16}
                className="quick-arrow"
              />

            </button>
          );
        })}

      </div>

    </section>
  );
}

export default function DashboardPage() {
  return (
    <div className="dashboard-layout">

      <Sidebar />

      <main className="main-content">

        <Topbar />

        <div className="dashboard-content">

          <section className="dashboard-summary">

            <div className="page-heading">
              <div>

                <p className="page-label">
                  OVERVIEW
                </p>

                <h2>
                  Dashboard
                </h2>

                <p>
                  A clear overview of your certificate
                  management workspace.
                </p>

              </div>
            </div>

            <div className="stats-grid">

              <StatCard
                title="Total Projects"
                value={0}
                icon={<FolderKanban size={21} />}
                description="Projects created"
                type="blue"
              />

              <StatCard
                title="Total Certificates"
                value={0}
                icon={<FileText size={21} />}
                description="Certificates uploaded"
                type="gold"
              />

              <StatCard
                title="Certificates Processed"
                value={0}
                icon={<CheckCircle2 size={21} />}
                description="Successfully processed"
                type="green"
              />

              <StatCard
                title="Pending / Failed"
                value={0}
                icon={<AlertTriangle size={21} />}
                description="Requires attention"
                type="orange"
              />

            </div>

          </section>

          <QuickActions />

          <section className="dashboard-info">

            <div className="info-icon">
              <FileCheck2 size={21} />
            </div>

            <div className="info-content">

              <h3>
                Your certificate workspace
              </h3>

              <p>
                Create a project, upload certificates and
                let Akshara Nidhi extract the relevant
                certificate information using AI.
              </p>

            </div>

            <div className="info-status">
              <span className="status-dot"></span>
              Ready for uploads
            </div>

          </section>

        </div>

      </main>

    </div>
  );
}