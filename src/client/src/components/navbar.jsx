import React, { useState, useRef, useEffect } from "react";
import SidebarIcon from "../assets/sidebar.svg";
import DefaultProfile from "../assets/defaultuserpic.svg"
import { NavLink } from "react-router-dom";

export default function Navbar({ toggleSidebar }) {

  const [isMenuOpen, setIsMenuOpen] = useState(false); 
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="navbar">
      <button className="menu-btn" onClick={toggleSidebar}>
        <img src={SidebarIcon} alt="sidebar" className="sidebar-icon" />
      </button>

      <div className="navbar-right" ref={menuRef}>
        <img src={DefaultProfile} alt="User profile" className="user-pic" onClick={() => setIsMenuOpen((prev) => !prev)} />
      </div>

      {isMenuOpen && (
          <div className="profile-modal" ref={menuRef}>
            <button className="close-btn" onClick={() => setIsMenuOpen(false)}>
              &times;
            </button>
            <img src={DefaultProfile} alt="User profile" className="modal-pic" />
            <p className="modal-greeting">Hello, JUAN DELA CRUZ</p>
            <div className="modal-buttons">
              <NavLink to="/profile" className={({ isActive }) => `modal-btn ${isActive ? "active" : ""}`}>
                Profile
              </NavLink>
              <NavLink to="/signout" className={({ isActive }) => `modal-btn ${isActive ? "active" : ""}`}>
                Log out
              </NavLink>
            </div>
          </div>
      )}
    </nav>
  );
}
