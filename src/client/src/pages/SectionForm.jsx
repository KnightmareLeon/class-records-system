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
  const [dialogMessage, setDialogMessage] = useState("");
  const [showDialog, setShowDialog] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const addLearningOutcome = () => {  //my code
    setLearningOutcomeValues([...learningOutcomeValues, ""]);
  };

  const titles = {
    'add' : 'Add Section',
    'edit' : `Edit ${subject_code} ${section_code}, A.Y. ${academic_year} ${semester}`,
    'copy' : `Duplicate ${subject_code} ${section_code}, A.Y. ${academic_year} ${semester}`
  };

  const semesterMap = {
    '1st Semester' : '1',
    '2nd Semester' : '2',
    'Summer Term' : '3'
  };

  const [academicYears, setAcademicYears] = useState([])

  useEffect(() => {
    setTitle(titles[action] ?? "Error");
    fetch("/api/section/academic_years")
      .then(response => response.json())
      .then(
        data => {
          setAcademicYears(data.academic_years);
          if(action === 'add') {
            setAcademicYearValue(data.academic_years[0])
          }
      })
      .catch(error => console.error("Error:", error));

    if(action === 'edit'){
      const params = new URLSearchParams({
        section_code,
        subject_code,
        academic_year,
        semester
      });
      fetch(`/api/section/details?${params.toString()}`)
        .then(response => response.json())
        .then(
            data => {
              setSubjectNameValue(data.subject_name);
              setLearningOutcomeValues(data.learning_outcomes)
        })
        .catch(error => console.error("Error:", error));
      
      setSectionCodeValue(section_code);
      setSubjectCodeValue(subject_code);
      setAcademicYearValue(academic_year);
      setSemesterValue(semesterMap[semester])
    }
  }, []);

  const handleDialogConfirm = () => {
    setShowDialog(false);
    if (isSuccess) {
      navigate("/dashboard");
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if(action === 'add'){
      fetch("/api/section", {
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
        setDialogMessage(data.message);
        setIsSuccess(response.status === 201);
        setShowDialog(true);
      })
    }
    else if (action === 'edit') {
      fetch("/api/section", {
        method: 'PUT',
        headers: {'Content-Type': "application/json"},
        body: JSON.stringify({
          academic_year,
          semester,
          section_code,
          subject_code,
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
        setDialogMessage(data.message);
        setIsSuccess(response.status === 200);
        setShowDialog(true);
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
                maxLength={20}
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
                maxLength={10}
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
                maxLength={128}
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
                    value={academicYearValue}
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
                    value={semesterValue}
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
            
            <button type="button" onClick={addLearningOutcome} className="add-lo">Add Learning Outcome</button>
            
          </div>
        </div>
        <div className="cancel-confirm-buttons">
          <button 
            type="submit"
            className="submit action-button primary-yellow-background">
              Submit
          </button>
          <button 
            type="button"
            className="cancel action-button primary-red-background" 
            onClick={() => setTimeout(() => navigate("/dashboard"), 0)}
          >
            Cancel
          </button>
        </div>
      </form>

      {showDialog && (
        <div className="modal-overlay">
          <div className="dialog-box">
            <p>{dialogMessage}</p>
            <div className="modal-buttons">
              <button 
                className="confirm action-button primary-red-background" 
                onClick={handleDialogConfirm}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

    </div>

  );
}