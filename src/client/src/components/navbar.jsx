import React, { useState, useRef, useEffect } from "react";
import SidebarIcon from "../assets/sidebar.svg";
import DefaultProfile from "../assets/defaultuserpic.svg";
import { NavLink } from "react-router-dom";
import { useTitle } from "../context/TitleContext";
import { useAuth } from "../context/AuthContext";

export default function Navbar({ toggleSidebar }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const { title } = useTitle();
  const { user } = useAuth();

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
      <div className="navbar-left">
        <button className="menu-btn" onClick={toggleSidebar}>
          <img src={SidebarIcon} alt="sidebar" className="sidebar-icon" />
        </button>
        <h1 className="navbar-title">{title}</h1>
      </div>
      <div className="navbar-right" ref={menuRef}>
        <img
          src={user?.picture}
          alt="User profile"
          className="user-pic"
          onClick={() => setIsMenuOpen((prev) => !prev)}
        />
      </div>

      {isMenuOpen && (
        <div className="profile-modal" ref={menuRef}>
          <button className="close-btn" onClick={() => setIsMenuOpen(false)}>
            &times;
          </button>
          <img src={user?.picture} alt="User profile" className="modal-pic" />
          <p className="modal-greeting">Hello, {user?.name}</p>
          <div className="modal-buttons">
            <NavLink
              to="/profile"
              className={({ isActive }) =>
                `modal-btn ${isActive ? "active" : ""}`
              }
            >
              Profile
            </NavLink>
            <NavLink
              to="/login"
              className={({ isActive }) => `modal-btn ${isActive ? "active" : ""}` }onClick={handleSignOut}>
              Sign Out
            </NavLink>
          </div>
        </div>
      )}
    </nav>
  );
}
