import {
  LayoutDashboard,
  FolderKanban,
  Upload,
  ClipboardList,
  BarChart3,
  Settings,
  LogOut,
  Database,
  CheckCircle2,
} from "lucide-react";

import "./Sidebar.css";

const navigationItems = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Projects",
    path: "/projects",
    icon: FolderKanban,
  },
  {
    label: "Upload Certificates",
    path: "/upload-certificates",
    icon: Upload,
  },
  {
    label: "Certificate Records",
    path: "/certificate-records",
    icon: ClipboardList,
  },
  {
    label: "Reports",
    path: "/reports",
    icon: BarChart3,
  },
  {
    label: "Settings",
    path: "/settings",
    icon: Settings,
  },
];

export default function Sidebar() {
  const currentPath = window.location.pathname;

  const navigate = (path) => {
    window.location.href = path;
  };

  const handleLogout = () => {
    localStorage.removeItem("akshara_nidhi_logged_in");
    window.location.href = "/login";
  };

  return (
    <aside className="sidebar">

      <div className="brand">

        <div className="brand-icon">
          <Database size={21} />
        </div>

        <div className="brand-text">
          <h2>Akshara Nidhi</h2>
          <span>Certificate Intelligence</span>
        </div>

      </div>

      <div className="menu-label">
        ADMIN PANEL
      </div>

      <nav className="sidebar-menu">

        {navigationItems.map((item) => {
          const Icon = item.icon;

          const isActive =
            item.path === "/dashboard"
              ? currentPath === "/" ||
                currentPath === "/dashboard"
              : currentPath.startsWith(item.path);

          return (
            <button
              key={item.path}
              type="button"
              className={`menu-item ${
                isActive ? "active" : ""
              }`}
              onClick={() => navigate(item.path)}
            >
              <Icon size={18} />

              <span>
                {item.label}
              </span>
            </button>
          );
        })}

      </nav>

      <div className="sidebar-bottom">

        <div className="security-box">

          <div className="security-icon">
            <CheckCircle2 size={16} />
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
          type="button"
          className="menu-item logout"
          onClick={handleLogout}
        >
          <LogOut size={18} />

          <span>
            Logout
          </span>
        </button>

      </div>

    </aside>
  );
}