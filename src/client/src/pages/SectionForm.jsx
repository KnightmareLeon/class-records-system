import { useEffect } from "react";
import { useParams } from 'react-router-dom';
import { useTitle } from "../context/TitleContext";

import './SectionForm.css'

export default function SectionForm() {
  const { setTitle } = useTitle();
  const { action, academic_year, semester, section_code } = useParams();

  const titles = {
    'add' : 'Add Section',
    'edit' : `Edit ${section_code}, A.Y. ${academic_year} ${semester}`,
    'copy' : `Duplicate ${section_code}, A.Y. ${academic_year} ${semester}`
  };

  useEffect(() => {
    setTitle(titles[action] ?? "Error");
  }, []);

  const learning_outcomes = [];
  for(let i = 1; i < 5; i++){
    learning_outcomes.push(
        {id: `l${i}`, label: `L0${i}`}
    );
  }

  const handleSubmit = (event) => {
    event.preventDefault();
  };

  return (
    <div className="margin-20">
      <form onSubmit={handleSubmit}>
        <div className="form-section">
          <div className="margin-20 content">
            <span className="form-section-title">Course Details</span>
            <div className="form-row">
              <label htmlFor="section_code">Section Code</label>
              <input type="text" id="section_code" name="section_code"></input>
            </div>
            <div className="form-row">
              <label htmlFor="subject_code">Subject Code</label>
              <input type="text" id="subject_code" name="subject_code"></input>
            </div>
            <div className="form-row">
              <label htmlFor="subject_name">Subject Name</label>
              <input type="text" id="subject_name" name="subject_name"></input>
            </div>
           </div>
        </div>
        <div className="form-section">
          <div className="margin-20 content">
            <span className="form-section-title">Offering Schedule</span>
            <div className="form-row justify-content-space-around">
                <div className="form-rowcolumn">
                  <label htmlFor="academic_year">Academic Year</label>
                  <select id="academic_year">
                    <option value="1">A.Y. 2025-2026</option>
                    <option value="2">A.Y. 2024-2025</option>
                    <option value="3">A.Y. 2023-2024</option>
                  </select>
                </div>
                <div className="form-rowcolumn">
                  <label htmlFor="semester">Semester</label>
                  <select id="semester">
                    <option value="1">1st Semester</option>
                    <option value="2">2nd Semester</option>
                    <option value="3">Summer Semester</option>
                  </select>
                </div>
            </div>
          </div>
        </div>
        <div className="form-section">
          <div className="margin-20 content">
            <span className="form-section-title">Learning Outcomes</span>
            {learning_outcomes.map((loc) => (
                <div className="form-row">
                  <label htmlFor={loc.id}>{loc.label}</label>
                  <input type="text" id={loc.id} name={loc.id}></input>
                </div>
            ))}
          </div>
        </div>
        <div className="section-form-buttons">
          <button type="submit" className="submit">Submit</button>
          <button className="cancel">Cancel</button>
        </div>
      </form>
    </div>
  );
}