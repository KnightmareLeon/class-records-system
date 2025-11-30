import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { TitleProvider } from "./context/TitleContext";
import { AuthProvider } from "./context/AuthContext";

//Import pages
import Dashboard from './pages/Dashboard.jsx'
import Profile from './pages/Profile.jsx'
import Signout from './pages/Signout.jsx'
import SignInWithMyiit from './pages/SignInWithMyiit.jsx'
import Section from './pages/section/Section.jsx'
import SectionForm from './pages/SectionForm.jsx'
import VisualizeAssessment from './pages/section/visualization/VisualizeAssessment.jsx'

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />, //App wraps all pages
    children: [
      { path: "*", element: <SignInWithMyiit /> },
      { path: "login", element: <SignInWithMyiit /> },
      { path: "dashboard", element: <Dashboard /> },
      {
        path: "section/:action/:academic_year/:semester/:section_code/:subject_code",
        element: <SectionForm />,
      },
      { path: "profile", element: <Profile /> },
      { path: "signout", element: <Signout /> },
      { path: "section/:academic_year/:semester/:section_code/:subject_code", element: <Section />},
      { path: "section/:academic_year/:semester/:section_code/:subject_code/visualize_asmt", element: <VisualizeAssessment />},
    ],
  },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <TitleProvider>
        <RouterProvider router={router} />
      </TitleProvider>
    </AuthProvider>
  </StrictMode>
);
