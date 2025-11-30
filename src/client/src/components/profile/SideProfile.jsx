import React from "react";
import "../../pages/ProfilePage.css";
import { useAuth } from "../../context/AuthContext";

const SideProfile = () => {
  const { user } = useAuth();

  return (
    <section className="personal-details.card">
      {/* Side Profile */}
      <div className="side-profile">
        <img src={user?.picture} alt="Profile" className="side-profile-img" />
      </div>

      <hr className="section-divider" />

      {/* Personal Details */}
      <div className="personal-details">
        <h2>Personal Details</h2>
        <div className="details-grid">
          <div className="field">
            <label>Name:</label>
            <div className="value">
              <h5>{user?.name}</h5>
            </div>
          </div>
          <div className="field">
            <label>Faculty ID:</label>
            <div>2022-0001</div>
          </div>
          <div className="field">
            <label>Department:</label>
            <div className="value">Computer Science</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SideProfile;
