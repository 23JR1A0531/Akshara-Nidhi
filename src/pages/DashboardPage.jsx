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
  LayoutDashboard,
  ClipboardList,
  BarChart3,
  Settings,
  LogOut,
  Database,
  ArrowRight,
  FileCheck2,
} from "lucide-react";

import "./DashboardPage.css";

/* =====================================================
   SIDEBAR
===================================================== */
function Sidebar() {

  const handleNavigation = (page) => {
    console.log(`Navigate to: ${page}`);

    /*
      Future React Router navigation:

      dashboard     -> /dashboard
      projects      -> /projects
      upload        -> /upload
      records       -> /records
      reports       -> /reports
      settings      -> /settings
    */
  };

  const handleLogout = () => {
    console.log("Logout action triggered");

    /*
      Future:
      - Clear authentication token
      - Clear session
      - Navigate to /login
    */
  };

  return (
    <aside className="sidebar">

      {/* BRAND */}

      <div className="brand">

        <div className="brand-icon">
          <Database size={22} />
        </div>

        <div className="brand-text">
          <h2>Akshara Nidhi</h2>
          <span>Certificate Intelligence</span>
        </div>

      </div>


      <div className="menu-label">
        ADMIN PANEL
      </div>


      {/* NAVIGATION */}

      <nav className="sidebar-menu">

        <button
          className="menu-item active"
          onClick={() => handleNavigation("dashboard")}
        >
          <LayoutDashboard size={19} />
          <span>Dashboard</span>
        </button>


        <button
          className="menu-item"
          onClick={() => handleNavigation("projects")}
        >
          <FolderKanban size={19} />
          <span>Projects</span>
        </button>


        <button
          className="menu-item"
          onClick={() => handleNavigation("upload")}
        >
          <Upload size={19} />
          <span>Upload Certificates</span>
        </button>


        <button
          className="menu-item"
          onClick={() => handleNavigation("records")}
        >
          <ClipboardList size={19} />
          <span>Certificate Records</span>
        </button>


        <button
          className="menu-item"
          onClick={() => handleNavigation("reports")}
        >
          <BarChart3 size={19} />
          <span>Reports</span>
        </button>


        <button
          className="menu-item"
          onClick={() => handleNavigation("settings")}
        >
          <Settings size={19} />
          <span>Settings</span>
        </button>

      </nav>


      {/* SIDEBAR BOTTOM */}

      <div className="sidebar-bottom">

        <div className="security-box">

          <div className="security-icon">
            <CheckCircle2 size={18} />
          </div>

          <div>

            <strong>
              AI Extraction Ready
            </strong>

            <p>
              Certificates will be processed
              automatically after upload.
            </p>

          </div>

        </div>


        <button
          className="menu-item logout"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </button>

      </div>

    </aside>
  );
}


/* =====================================================
   TOPBAR
===================================================== */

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

        {/* SEARCH */}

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


        {/* NOTIFICATION */}

        <button
          className="notification"
          aria-label="Notifications"
        >

          <Bell size={20} />

          <span className="notification-dot"></span>

        </button>


        {/* PROFILE */}

        <button
          className="profile"
          aria-label="Admin profile"
        >

          <div className="avatar">
            A
          </div>

          <div className="profile-info">

            <strong>
              Admin
            </strong>

            <span>
              Administrator
            </span>

          </div>

          <ChevronDown size={17} />

        </button>

      </div>

    </header>
  );
}


/* =====================================================
   STAT CARD
===================================================== */

function StatCard({
  title,
  value,
  icon,
  description,
  type
}) {

  return (

    <div className="stat-card">

      <div className={`stat-icon ${type}`}>
        {icon}
      </div>


      <div className="stat-content">

        <p>
          {title}
        </p>

        <h2>
          {value}
        </h2>

        <span className="stat-description">
          {description}
        </span>

      </div>

    </div>

  );
}


/* =====================================================
   QUICK ACTIONS
===================================================== */

function QuickActions() {

  const actions = [

    {
      title: "Upload Certificate",
      description: "Upload a single certificate",
      icon: Upload,
      type: "primary",
      action: "upload",
    },

    {
      title: "Bulk Upload",
      description: "Upload multiple certificates",
      icon: Files,
      type: "blue",
      action: "bulk-upload",
    },

    {
      title: "Create Project",
      description: "Create a new project",
      icon: Plus,
      type: "gold",
      action: "create-project",
    },

    {
      title: "View Certificates",
      description: "Browse certificate records",
      icon: FileText,
      type: "white",
      action: "records",
    },

    {
      title: "Download Excel",
      description: "Export certificate data",
      icon: Download,
      type: "white",
      action: "excel",
    },

  ];


  const handleAction = (action) => {

    console.log(`Quick action selected: ${action}`);

    /*
      Future navigation:

      upload
        -> /upload

      bulk-upload
        -> /upload?mode=bulk

      create-project
        -> /projects/create

      records
        -> /certificates

      excel
        -> generate and download Excel
    */
  };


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

        {actions.map((action, index) => {

          const Icon = action.icon;

          return (

            <button
              key={index}
              className={`quick-action ${action.type}`}
              onClick={() => handleAction(action.action)}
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


/* =====================================================
   DASHBOARD
===================================================== */

export default function Dashboard() {

  /*
    CURRENTLY ZERO STATE

    These values are intentionally 0.

    Later they can come from:
      API
      Database
      Backend
      Authentication context
      Project service
      Certificate service
  */

  const totalProjects = 0;

  const totalCertificates = 0;

  const certificatesProcessed = 0;

  const pendingFailed = 0;


  return (

    <div className="dashboard-layout">

      {/* SIDEBAR */}

      <Sidebar />


      {/* MAIN */}

      <main className="main-content">

        {/* TOPBAR */}

        <Topbar />


        <div className="dashboard-content">

          {/* =================================================
              DASHBOARD SUMMARY
          ================================================= */}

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


            {/* STATISTICS */}

            <div className="stats-grid">

              <StatCard
                title="Total Projects"
                value={totalProjects}
                icon={<FolderKanban size={21} />}
                description="Projects created"
                type="blue"
              />


              <StatCard
                title="Total Certificates"
                value={totalCertificates}
                icon={<FileText size={21} />}
                description="Certificates uploaded"
                type="gold"
              />


              <StatCard
                title="Certificates Processed"
                value={certificatesProcessed}
                icon={<CheckCircle2 size={21} />}
                description="Successfully processed"
                type="green"
              />


              <StatCard
                title="Pending / Failed"
                value={pendingFailed}
                icon={<AlertTriangle size={21} />}
                description="Requires attention"
                type="orange"
              />

            </div>

          </section>


          {/* =================================================
              QUICK ACTIONS
          ================================================= */}

          <QuickActions />


          {/* =================================================
              SIMPLE INFORMATION MESSAGE
          ================================================= */}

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