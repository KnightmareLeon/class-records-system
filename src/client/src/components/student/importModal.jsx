import { useState, useRef } from 'react';
import '../../App.css';
import './importModal.css';
import XIcon from "../../assets/x-symbol.svg";

export default function ImportModal({ onClose, onSave, sec_code, sub_code, a_year, sem }) {

  const [fileName, setFileName] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [viableData, setViableData] = useState([]);
  const [nonViable, setNonViable] = useState([]);
  const [alreadyEnrolled, setAlreadyEnrolled] = useState([]);
  const [nonExistent, setNonExistent] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");

  const fileInputRef = useRef(null);
  const showError = (message) => {
    setErrorMessage(message);
    setTimeout(() => setErrorMessage(""), 2000); // <-- clear after 2 seconds
  };

  const handleFile = (file) => {
    if (!file) return;
    if (!file.name.endsWith(".csv")) {
      showError("Only CSV files allowed.");
      return;
    }

    setFileName(file.name);
    setSelectedFile(file);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const csv = e.target.result;
      const ids = csv.split(/\r?\n/).map(line => line.trim()).filter(line => line && line.toLowerCase() !== "student_id");
      const lines = csv.split(/\r?\n/).map(line => line.trim()).filter(line => line);

      if (csv.trim() === "") {
        showError("CSV file is empty.")
        setSelectedFile(null);
        setFileName("");
        return;
      }

      if (lines[0].toLowerCase() !== "student_id") {
        showError("CSV must contain a 'student_id' header in the first row.");
        setSelectedFile(null);
        setFileName("");
        return;
      }

      if (ids.length === 0) {
        showError("CSV does not contain any student IDs.");
        setSelectedFile(null);
        setFileName("");
        return;
      }

      const res = await fetch("/api/import/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          students: ids,
          section_code: sec_code,
          subject_code: sub_code,
          a_year,
          sem
        })
      });

      const data = await res.json();
      setViableData(data.viable_data);
      setNonViable(data.non_viable);
      setNonExistent(data.non_existent);
      setAlreadyEnrolled(data.already_enrolled);
    };

    reader.readAsText(file);
  };

  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop = (e) => { e.preventDefault(); setIsDragging(false); handleFile(e.dataTransfer.files[0]); };

  const handleUpload = async () => {
    if (!selectedFile) { showError("Upload a CSV first");  return; }

    const formData = new FormData();
    formData.append("file", selectedFile);

    const response = await fetch(`/api/import/student?sec_code=${sec_code}&sub_code=${sub_code}&a_year=${a_year}&sem=${sem}`, {
      method: "POST",
      body: formData,
    });

    const data = await response.json();
    if (data.error) {
      showError(data.error);
      setViableData([]);
      setNonViable([]);
      setNonExistent([]);
      setAlreadyEnrolled([]); 
    } else {
      onSave(data);
      onClose();
    }
  };

  return (
    <div className='modal-overlay'>
      <div className='modal-content import-modal-content'>
        <button className='x-button' onClick={onClose}><img src={XIcon} alt="close" /></button>
        <h2>Upload CSV</h2>
        <h3>CSV Format:</h3>
        <h4>student_id</h4>
        <h4>YYYY-NNNN</h4>

        <div
          className={`drop-area ${isDragging ? "dragging" : ""}`}
          onClick={() => fileInputRef.current.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <p>Drag & Drop CSV here or click to select</p>
          {fileName && <p className="file-preview">Selected: {fileName}</p>}
          <input
            type="file"
            accept=".csv"
            ref={fileInputRef}
            onChange={(e) => handleFile(e.target.files[0])}
            hidden
          />
        </div>
        {errorMessage && <div className="error-message">{errorMessage}</div>}
        {viableData.length > 0 && (
          <div className="viable-table">
            <h3>Students to be Enrolled</h3>
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Program</th>
                  <th>Year</th>
                </tr>
              </thead>
              <tbody>
                {viableData.map(s => (
                  <tr key={s.student_id}>
                    <td>{s.student_id}</td>
                    <td>{s.first_name} {s.last_name}</td>
                    <td>{s.program_code}</td>
                    <td>{s.year_level}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <hr />

        {alreadyEnrolled.length > 0 && (
          <div className="non-viable">
            <h3>Already Enrolled</h3>
            <p>{alreadyEnrolled.join(", ")}</p>
          </div>
        )}

        {nonExistent.length > 0 && (
          <div className="non-viable">
            <h3>Does not Exist</h3>
            <p>{nonExistent.join(", ")}</p>
          </div>
        )}

        <div className="modal-buttons">
          <button type="button" className="add-button" onClick={handleUpload}>Enroll</button>
          <button type="button" className="cancel-button" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
