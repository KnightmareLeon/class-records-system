import React, { useState } from "react";
import './enrollStudentModal.css'
import XIcon from "../../assets/x-symbol.svg"

export default function EnrollStudentModal({ onClose, onSave}){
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
        <h2>Enroll Student</h2>
        <div>
          <form onSubmit={handleSubmit}>
            <div className="student-id">
              <label>Student ID</label>
              <input type="text" 
                name="studentId" 
                value={student} 
                className="student-input" 
                onChange={e => setStudent(e.target.value)}/>
            </div>
            <div className="modal-buttons">
              <button type="submit" className="add-button">Enroll</button>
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