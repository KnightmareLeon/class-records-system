import React, { useState } from "react";
import './editStudentModal.css'
import XIcon from "../../assets/x-symbol.svg"

export default function EditStudentModal({ onClose, onSave , student}){

  const [formData, setFormData] = useState({
    student_id: student.student_id,
    first_name: student.first_name,
    last_name: student.last_name,
    program_code: student.program_code,
    year_level: student.year_level,
    email: student.email
  });

  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const data = await onSave(formData);
      if (data.success === false) {
        alert(data.error);
      } else {
        onClose();
      }
    } catch (err) {
      alert("Something went wrong");
      console.error(err);
    }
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
                <input 
                  className="edit-input" 
                  name="student_id" 
                  value={formData.student_id}
                  onChange={handleChange}
                   />
              </div>
              <div className="edit-field">
                <label>First Name</label>
                <input 
                  className="edit-input" 
                  name="first_name" 
                  value={formData.first_name} 
                  onChange={handleChange} />
              </div>

              <div className="edit-field">
                <label>Last Name</label>
                <input 
                  className="edit-input" 
                  name="last_name" 
                  value={formData.last_name} 
                  onChange={handleChange} />
              </div>
              <div className="edit-field">
                <label>Program</label>
                <input 
                  className="edit-input" 
                  name="program_code" 
                  value={formData.program_code} 
                  onChange={handleChange} />
              </div>

              <div className="edit-field">
                <label>Year Level</label>
                <input 
                  className="edit-input" 
                  name="year_level" 
                  value={formData.year_level} 
                  onChange={handleChange} />
              </div>
              <div className="edit-field">
                <label>Email</label>
                <input 
                  className="edit-input" 
                  name="email" 
                  value={formData.email} 
                  onChange={handleChange} />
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