import React from "react";
import "../../pages/ProfilePage.css";

export default function PersonalDetails() {
  return (
    <section className="personal-details card">
      <h2>Personal details</h2>
      <hr className="section-divider" />
      <div className="details-grid">
        <div className="field">
          <label>Name:</label>
          <div className="value">Juan Dela Cruz</div>
        </div>
        <div className="field">
          <label>Faculty ID:</label>
          <div className="value">2022-0001</div>
        </div>
        <div className="field">
          <label>Department:</label>
          <div className="value">Computer Science</div>
        </div>
      </div>
    </section>
  );
}
