import Dashboard from "./pages/DashboardPage";
import ProjectsPage from "./pages/ProjectsPage";

function App() {
  const path = window.location.pathname;

  if (path === "/projects") {
    return <ProjectsPage />;
  }

  return <Dashboard />;
}

export default App;