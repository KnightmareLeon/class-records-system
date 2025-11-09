import React from "react";
import './unenrollStudentModal.css'
import XIcon from "../../assets/x-symbol.svg"

export default function UnenrollStudentModal({ 
  onClose, 
  onSuccess, 
  student, 
  sec_code, 
  sub_code, 
  a_year, 
  sem 
}) {

  const handleUnenroll = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("/api/unenroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_id: student.student_id,
          section_code: sec_code,
          subject_code: sub_code,
          academic_year: a_year,
          semester: sem
        })
      });

      const data = await res.json();

      if (data.success) {
        onSuccess(student.student_id);
        onClose();
      } else {
        console.error("Unenroll failed:", data.error);
      }
    } catch (err) {
      console.error("Error:", err);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="x-button" onClick={onClose}>
          <img src={XIcon} alt="close" />
        </button>
        <h2>Unenroll Student</h2>
        <form onSubmit={handleUnenroll}>
          <div>
            <label>Are you sure you want to Unenroll {student.first_name} {student.last_name}?</label>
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
  );
}
