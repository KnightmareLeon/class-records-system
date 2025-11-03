import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import {createBrowserRouter, RouterProvider} from "react-router-dom"
import { TitleProvider } from "./context/TitleContext";

//Import pages
import Dashboard from './pages/Dashboard.jsx'
import AddSubject from './pages/Addsubject.jsx'
import EditSubject from './pages/EditSubject.jsx'
import Profile from './pages/Profile.jsx'
import Signout from './pages/Signout.jsx'
import SignInWithMyiit from './pages/SignInWithMyiit.jsx'
import Section from './pages/section/Section.jsx'

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,   //App wraps all pages
    children: [
      { path: "*", element: <SignInWithMyiit />},
      { path: "login", element: <SignInWithMyiit /> },
      { path: "dashboard", element: <Dashboard /> },
      { path: "add-subject", element: <AddSubject /> },
      { path: "edit-subject", element: <EditSubject />},
      { path: "profile", element: <Profile /> },
      { path: "signout", element: <Signout /> },
      { path: "section/:academic_year/:semester/:section_code", element: <Section />},
    ],
  },
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <TitleProvider>
      <RouterProvider router={router}/>
    </TitleProvider>
  </StrictMode>,
)
