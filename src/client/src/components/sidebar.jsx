import React from "react";
import DashboardIcon from "../assets/home.svg";
import AddSubjectIcon from "../assets/addsubj.svg";
import ProfileIcon from "../assets/profile.svg";
import SignOutIcon from "../assets/signout.svg";
import { NavLink, useNavigate } from "react-router-dom";

export default function Sidebar({ isOpen }) {
  const navigate = useNavigate();

  // Calls signout route to clear cookie server-side
  const handleSignOut = async (e) => {
    e.preventDefault();
    try {
      await fetch("/api/auth/signout", { method: "POST" });
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Sign out failed:", error);
      navigate("/login", { replace: true });
    }
  };

  return (
    <aside className={`sidebar ${isOpen ? "open" : ""}`}>
      <ul>
        <li>
          <NavLink to="/dashboard" className={({ isActive }) => (isActive ? "active" : "")}>
            <img src={DashboardIcon} alt="dashboard" />
            <span>Dashboard</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/section/add/new-ay/new-sem/new-sec-code/new-sub-code" className={({ isActive }) => (isActive ? "active" : "")}>
            <img src={AddSubjectIcon} alt="add subject" />
            <span>Add Subject</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/profile" className={({ isActive }) => (isActive ? "active" : "")}>
            <img src={ProfileIcon} alt="profile" />
            <span>Profile</span>
          </NavLink>
        </li>
        <li>
          <a href="#" onClick={handleSignOut}>
            <img src={SignOutIcon} alt="sign out" />
            <span>Sign out</span>
          </a>
        </li>
      </ul>
    </aside>
  );
}