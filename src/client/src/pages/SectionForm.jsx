import { useEffect, useState} from "react";
import { useParams } from 'react-router-dom';
import { useTitle } from "../context/TitleContext";
import { useNavigate } from "react-router-dom";
import './SectionForm.css'

export default function SectionForm() {
  const navigate = useNavigate();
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

    if(action === 'add'){
      fetch("http://127.0.0.1:5000/api/section/add", {
        method: 'POST',
        headers: {'Content-Type': "application/json"},
        body: JSON.stringify({
          academicYearValue,
          semesterValue,
          sectionCodeValue,
          subjectCodeValue,
          subjectNameValue,
          learningOutcomeValues
        })
      })
      .then(async (response) => {
        const data = await response.json();
        alert(data.message)
        if (response.status === 201) {
          setTimeout(() => navigate("/dashboard"), 0);
        }
      })
    }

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
                value={sectionCodeValue}
                onChange={e => setSectionCodeValue(e.target.value)}
                required>
              </input>
            </div>
            <div className="form-row">
              <label htmlFor="subject_code">Subject Code</label>
              <input
                type="text"
                id="subject_code"
                name="subject_code"
                value={subjectCodeValue}
                onChange={e => setSubjectCodeValue(e.target.value)}
                required>
              </input>
            </div>
            <div className="form-row">
              <label htmlFor="subject_name">Subject Name</label>
              <input
                type="text"
                id="subject_name"
                name="subject_name"
                value={subjectNameValue}
                onChange={e => setSubjectNameValue(e.target.value)}
                required>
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
                    defaultValue={academicYearValue}
                    onChange={e => setAcademicYearValue(e.target.value)}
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
                    defaultValue={semesterValue}
                    onChange={e => setSemesterValue(e.target.value)}
                    required>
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
                    name={id}
                    onChange={(e) => {
                      const newLearningOutcomes = [...learningOutcomeValues];
                      newLearningOutcomes[index] = e.target.value;
                      setLearningOutcomeValues(newLearningOutcomes);
                    }}
                    required>
                  </input>
                </div>
              )
            })}
          </div>
        </div>
        <div className="section-form-buttons">
          <button type="submit" className="submit">Submit</button>
          <button className="cancel" onClick={() => setTimeout(() => navigate("/dashboard"), 0)}>Cancel</button>
        </div>
      </form>
    </div>
  );
}