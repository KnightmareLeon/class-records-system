import { useEffect, useState } from "react";
import "./ClassRecordTable.css";
import SendEmailIcon from "../../assets/sendemail.svg";

export default function ClassRecord({
  section = "BSCS1-A",
  subject = "CS101",
  year = "2024-2025",
  semester = 1,
}) {
  const [students, setStudents] = useState([]);
  const [assessments, setAssessments] = useState([]);

  const parseSemester = (s) => {
    if (typeof s === "number") return s;
    const match = s.match(/\d+/);
    return match ? parseInt(match[0]) : 1;
  };

  const fetchClassRecord = async () => {
    try {
      const url = new URL("http://127.0.0.1:5000/api/class_record");
      url.searchParams.append("sec_code", section);
      url.searchParams.append("sub_code", subject);
      url.searchParams.append("a_year", year);
      url.searchParams.append("sem", parseSemester(semester));

      const response = await fetch(url);
      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();

      setStudents(data.students || []);
      setAssessments(data.assessments || []);
    } catch (err) {
      console.error("Error fetching class record:", err);
    }
  };

  const handleSendEmail = async (student) => {
    try {
      const response = await fetch("http://127.0.0.1:5000/api/send_email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_id: student.student_id,
          email: student.email, // make sure student object has email
          section,
          subject,
          year,
          semester: parseSemester(semester),
        }),
      });

      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      alert(`Email sent to ${student.first_name} ${student.last_name}`);
    } catch (err) {
      console.error("Error sending email:", err);
      alert(`Failed to send email to ${student.first_name}`);
    }
  };

  useEffect(() => {
    fetchClassRecord();
  }, [section, subject, year, semester]);

  // Helper to get student score by assessment key
  const getStudentScore = (student, assessmentKey) =>
    student[assessmentKey] ?? "-";


  return (
    <div className="class-record-container">
      <table className="class-record-table">
        <thead>
          <tr>
            <th>STUDENT IDS</th>
            <th>STUDENT NAMES</th>
            {assessments.map((a, idx) => (
              <th key={idx}>{a.title}</th>
            ))}
            <th>PERCENTAGE</th>
            <th>GWA</th>
            <th>EMAIL</th>
          </tr>
        </thead>
        <tbody>
          {students.map((s, idx) => (
            <tr key={idx}>
              <td>{s.student_id}</td>
              <td>
                {s.last_name}, {s.first_name}
              </td>
              {assessments.map((a, i) => (
                <td key={i}>{getStudentScore(s, a.key)}</td>
              ))}
              <td>{s.percentage}</td>
              <td>{s.gwa}</td>
              <td>{s.email}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="table-actions">
        <button className="visualize-btn">Visualize</button>
        <button className="add-btn">Add Assessment</button>
      </div>
    </div>
  );
}
