import React, { useState } from "react";
import './editStudentModal.css'
import XIcon from "../../assets/x-symbol.svg"

export default function EditStudentModal({ onClose, onSave}){
  const [student, setStudent] = useState("")

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(student);
    onClose();
  };

  return(
    <div className="edit-modal-overlay">
      <div className="edit-modal-content">
        <button className="x-button" onClick={onClose}>
          <img src={XIcon} alt="close" />
        </button>
        <h2>Edit Student Record</h2>
        <h3>Personal Information</h3>
        <div>
          <form onSubmit={handleSubmit}>
            <div className="edit-form-grid">
              <div className="edit-field">
                <label>Student ID No.</label>
                <input className="edit-input" type="text" />
              </div>
              <div className="edit-field">
                <label>First Name</label>
                <input className="edit-input" type="text" />
              </div>

              <div className="edit-field">
                <label>Last Name</label>
                <input className="edit-input" type="text" />
              </div>
              <div className="edit-field">
                <label>Program</label>
                <input className="edit-input" type="text" />
              </div>

              <div className="edit-field">
                <label>Year Level</label>
                <input className="edit-input" type="text" />
              </div>
              <div className="edit-field">
                <label>Email</label>
                <input className="edit-input" type="text" />
              </div>
            </div>

            <div className="edit-modal-buttons">
              <button type="submit" className="edit-button">Update</button>
              <button type="button" className="edit-cancel-button" onClick={onClose}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}