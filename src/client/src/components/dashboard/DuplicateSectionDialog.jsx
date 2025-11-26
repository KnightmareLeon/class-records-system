import { useState, useEffect } from "react";

import "./DuplicateSectionDialog.css";
import XIcon from "../../assets/x-symbol.svg";

export default function DuplicateSectionDialog({section, academicYears, isOpen, onClose, onSubmit}){
  const [ formData, setFormData] = useState({
    academic_year: null,
    section_code: null,
    subject_code: null,
    semester: null,
    include_asmts: false
  })

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  useEffect(() => {
    setFormData({...section, include_asmts: false})
  }, [section])

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(formData)
  }

  if (!isOpen) return null;

  return(
    <div className="modal-overlay">
      <div 
        className="duplicate-section-dialog-modal-content "
        onClick={(e) => e.stopPropagation()}
      >
        <header>
          {section !== null && (
            <h2 className="duplicate-section-dialog-title">
              {`Duplicating ${section.subject_code} ${section.section_code}, A.Y. ${section.academic_year} ${section.semester}`}
            </h2>
          )}
          <button className="button" onClick={onClose}>
            <img src={XIcon} alt="close" />
          </button>
        </header>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <span>
              {`Subject Code: ${formData.subject_code}`}
            </span>
          </div>
          <div className="form-row">
            <div className="form-rowcolumn">
              <label htmlFor="section_code">Section Code</label>
                <input
                  type="text"
                  id="section_code"
                  name="section_code"
                  value={formData.section_code}
                  maxLength={20}
                  onChange={e => setFormData(prev => ({...prev, section_code:(e.target.value)}))}
                  required>
                </input>
              </div>
          </div>
          <div className="form-row">
            <div className="form-rowcolumn">
              <label htmlFor="academic_year">Academic Year</label>
              <select
                id="academic_year"
                value={formData.academic_year}
                onChange={e => setFormData(prev => ({...prev, academic_year:(e.target.value)}))}
                required>
                  {academicYears.map(ay => (
                    <option value={ay}>A.Y. {ay}</option>
                  ))}
              </select>
            </div>
            <div className="form-rowcolumn">
              <label htmlFor="semester">Semester</label>
                <select
                  id="semester"
                  value={formData.semester}
                  onChange={e => setFormData(prev => ({...prev, semester:(e.target.value)}))}
                  required>
                    <option value="1st Semester">1st Semester</option>
                    <option value="2nd Semester">2nd Semester</option>
                    <option value="Summer Term">Summer Term</option>
                </select>
            </div>
          </div>
          <div className="form-row">
            <div className="checkbox-row">
              <label htmlFor="includeAsmts">Include Assessments?</label>
              <input
                id="includeAsmts"
                type="checkbox"
                onChange={(e) => setFormData(prev => ({...prev, include_asmts:(e.target.checked)}))}
              >
              </input>
            </div>
          </div>
          <div className="cancel-confirm-buttons">
            <button 
              type="button"
              className="cancel action-button primary-red-background" 
              onClick={onClose}
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="submit action-button primary-yellow-background">
                Done
            </button>
            
          </div>
        </form>
      </div>
    </div>
  );
}