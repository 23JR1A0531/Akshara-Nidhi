import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import ProjectsPage from "./pages/ProjectsPage";
import UploadCertificatesPage from "./pages/UploadCertificatesPage";
import CertificateRecordsPage from "./pages/CertificateRecordsPage";
import ReportsPage from "./pages/ReportsPage";
import SettingsPage from "./pages/SettingsPage";
import UploadLinksPage from "./pages/UploadLinksPage";
import PublicUploadPage from "./pages/PublicUploadPage";

function App() {
  const path = window.location.pathname;

  const isLoggedIn =
    localStorage.getItem("akshara_nidhi_logged_in") === "true";

  if (path === "/login") {
    return <LoginPage />;
  }
  if (path.startsWith("/public-upload/")) {
    return <PublicUploadPage />;
  }
  if (!isLoggedIn) {
    return <LoginPage />;
  }

  if (path === "/" || path === "/dashboard") {
    return <DashboardPage />;
  }

  if (path === "/projects") {
    return <ProjectsPage />;
  }
  if (path === "/upload-links") {
    return <UploadLinksPage />;
  }
  if (path === "/upload-certificates") {
    return <UploadCertificatesPage />;
  }

  if (path === "/certificate-records") {
    return <CertificateRecordsPage />;
  }

  if (path === "/reports") {
    return <ReportsPage />;
  }

  if (path === "/settings") {
    return <SettingsPage />;
  }

  return <DashboardPage />;
}

export default App;