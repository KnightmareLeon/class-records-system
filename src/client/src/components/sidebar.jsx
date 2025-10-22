import React from "react";
import DashboardIcon from "../assets/home.svg";
import AddSubjectIcon from "../assets/addsubj.svg";
import ProfileIcon from "../assets/profile.svg";
import SignOutIcon from "../assets/signout.svg";

export default function Sidebar({ isOpen }) {
  return (
    <aside className={`sidebar ${isOpen ? "open" : ""}`}>
      <ul>
        <li>
          <img src={DashboardIcon} alt="dashboard" />
          <span>Dashboard</span>
        </li>
        <li><img src={AddSubjectIcon} alt="add subject" />
          <span>Add Subject</span>
        </li>
        <li>
          <img src={ProfileIcon} alt="profile" />
          <span>Profile</span>
        </li>
        <li>
          <img src={SignOutIcon} alt="sign out" />
          <span>Sign out</span>
        </li>
      </ul>
    </aside>
  );
}
