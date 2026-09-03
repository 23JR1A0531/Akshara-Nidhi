import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import ProjectsPage from "./pages/ProjectsPage";
import UploadCertificatesPage from "./pages/UploadCertificatesPage";

function App() {
  const path = window.location.pathname;

  // Login
  if (path === "/login") {
    return <LoginPage />;
  }

  // Projects
  if (path === "/projects") {
    return <ProjectsPage />;
  }

  // Upload Certificates
  if (path === "/upload-certificates") {
    return <UploadCertificatesPage />;
  }

  // Dashboard
  // "/" and "/dashboard" both open Dashboard
  return <DashboardPage />;
}

export default App;