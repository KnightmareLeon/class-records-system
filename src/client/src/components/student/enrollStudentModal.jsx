import React, { useState } from "react";
import './enrollStudentModal.css'
import XIcon from "../../assets/x-symbol.svg"

export default function EnrollStudentModal({ onClose, onSave, sec_code, sub_code, a_year, sem}){
  const [student, setStudent] = useState("")
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`/api/add/student?sec_code=${sec_code}&sub_code=${sub_code}&a_year=${a_year}&sem=${sem}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ student_id: student }),
      });

      const data = await response.json();
      if (data.success === false) {
        setErrorMessage(data.error); 
        setTimeout(() => {
          setErrorMessage("");
        }, 2000);
      } else {
        setErrorMessage("");
        onSave(data);
        onClose();
      }
    } catch (error) {
      console.error("Error adding student:", error);
    }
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
            {errorMessage && <div className="error-message">{errorMessage}</div>}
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