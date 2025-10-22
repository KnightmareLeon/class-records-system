import React from "react";
import SidebarIcon from "../assets/sidebar.svg";

export default function Navbar({ toggleSidebar }) {
  return (
    <nav className="navbar">
      <button className="menu-btn" onClick={toggleSidebar}>
        <img src={SidebarIcon} alt="sidebar" className="sidebar-icon" />
      </button>
      <h1 className="navbar-title">Profile</h1>
    </nav>
  );
}
