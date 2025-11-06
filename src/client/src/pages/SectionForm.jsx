import { useEffect, useState} from "react";
import { useParams } from 'react-router-dom';
import { useTitle } from "../context/TitleContext";

import './SectionForm.css'

export default function SectionForm() {
  const { setTitle } = useTitle();
  const { action, academic_year, semester, section_code, subject_code } = useParams();

  //Variables for storing form's values
  const [academicYearValue, setAcademicYearValue] = useState("");
  const [semesterValue, setSemesterValue] = useState("1");
  const [sectionCodeValue, setSectionCodeValue] = useState("");
  const [subjectCodeValue, setSubjectCodeValue] = useState("");
  const [subjectNameValue, setSubjectNameValue] = useState("");
  const [learningOutcomeValues, setLearningOutcomeValues] = useState(["","","",""])

  const titles = {
    'add' : 'Add Section',
    'edit' : `Edit ${subject_code} ${section_code}, A.Y. ${academic_year} ${semester}`,
    'copy' : `Duplicate ${subject_code} ${section_code}, A.Y. ${academic_year} ${semester}`
  };

  const [academicYears, setAcademicYears] = useState([])

  useEffect(() => {
    setTitle(titles[action] ?? "Error");
  }, []);

  useEffect(() => {
    fetch("http://127.0.0.1:5000/api/section/academic_years")
      .then(response => response.json())
      .then(
        data => {
          setAcademicYears(data.academic_years);
          setAcademicYearValue(data.academic_years[0]);
      })
      .catch(error => console.error("Error:", error));
  }, []);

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
              <input
                type="text"
                id="section_code"
                name="section_code"
                value={sectionCodeValue}>
              </input>
            </div>
            <div className="form-row">
              <label htmlFor="subject_code">Subject Code</label>
              <input
                type="text"
                id="subject_code"
                name="subject_code"
                value={subjectCodeValue}>
              </input>
            </div>
            <div className="form-row">
              <label htmlFor="subject_name">Subject Name</label>
              <input
                type="text"
                id="subject_name"
                name="subject_name"
                value={subjectNameValue}>
                </input>
            </div>
          </div>
        </div>
        <div className="form-section">
          <div className="margin-20 content">
            <span className="form-section-title">Offering Schedule</span>
            <div className="form-row justify-content-space-around">
                <div className="form-rowcolumn">
                  <label htmlFor="academic_year">Academic Year</label>
                  <select
                    id="academic_year"
                    defaultValue={academicYearValue}>
                    {academicYears.map(ay => (
                      <option value={ay}>A.Y. {ay}</option>
                    ))}
                  </select>
                </div>
                <div className="form-rowcolumn">
                  <label htmlFor="semester">Semester</label>
                  <select
                    id="semester"
                    defaultValue={semesterValue}>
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
            {learningOutcomeValues.map((loutc, index) => {
              const id = `l${index + 1}`
              const label = `L0${index + 1}`
              return (
                <div className="form-row">
                  <label htmlFor={id}>{label}</label>
                  <input
                    type="text"
                    id={id}
                    value={loutc}
                    name={id}>
                  </input>
                </div>
              )
            })}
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