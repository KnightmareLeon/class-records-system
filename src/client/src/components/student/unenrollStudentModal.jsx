import React, { useState } from "react";
import './unenrollStudentModal.css'
import XIcon from "../../assets/x-symbol.svg"

export default function UnenrollStudentModal({ onClose, onSave}){
  const [student, setStudent] = useState("")

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(student);
    onClose();
  };

  return(
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="x-button" onClick={onClose}>
          <img src={XIcon} alt="close" />
        </button>
        <h2>Unenroll Student</h2>
        <div>
          <form onSubmit={handleSubmit}>
            <div>
              <label>Are you sure you want to Unenroll this student?</label>
            </div>
            <div className="modal-buttons">
              <button type="submit" className="del-button">Unenroll</button>
              <button type="button" className="cancel-button" onClick={onClose}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}