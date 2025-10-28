import { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Navbar from "./components/navbar";
import Sidebar from "./components/sidebar";
import { checkAuth } from "./utils/auth";
import "./App.css";

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  
  useEffect(() => {
    const verify = async () => {
      const data = await checkAuth();
      setAuthenticated(data.authenticated);

      if (!data.authenticated && location.pathname !== "/login") {
        navigate("/login", { replace: true });
      }

      if (data.authenticated && location.pathname === "/login") {
        navigate("/dashboard", { replace: true });
      }
    };
    verify();
  }, [location.pathname, navigate]);

  const hideUI = location.pathname === "/login";
  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  return (
    <div className={`app ${hideUI ? "hide-ui" : ""}`}>
      {!hideUI && authenticated && (
        <>
          <Sidebar isOpen={sidebarOpen} />
          <div className="main-content">
            <Navbar toggleSidebar={toggleSidebar} />
          </div>
        </>
      )}
      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}

export default App;
