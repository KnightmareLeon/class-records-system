import React from "react";
import DashboardIcon from "../assets/home.svg";
import AddSubjectIcon from "../assets/addsubj.svg";
import ProfileIcon from "../assets/profile.svg";
import SignOutIcon from "../assets/signout.svg";
import { NavLink } from "react-router-dom";

export default function Sidebar({ isOpen }) {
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
          <NavLink to="/add-subject" className={({ isActive }) => (isActive ? "active" : "")}>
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
          <NavLink to="/login" className={({ isActive }) => (isActive ? "active" : "")}>
            <img src={SignOutIcon} alt="sign out" />
            <span>Sign out</span>
          </NavLink>
        </li>
      </ul>
    </aside>
  );
}
