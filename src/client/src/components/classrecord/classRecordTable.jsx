import { useEffect, useState } from "react";
import "./ClassRecordTable.css";

export default function ClassRecord({
  section = "BSCS1-A",
  subject = "CS101",
  year = "2024-2025",
  semester = 1,
}) {
  const [students, setStudents] = useState([]);

  const parseSemester = (s) => {
    if (typeof s === "number") return s;
    const match = s.match(/\d+/);
    return match ? parseInt(match[0]) : 1; // default to 1 if parsing fails
  };

  useEffect(() => {
    const url = new URL(
      "http://127.0.0.1:5000/api/student/get_students_from_section"
    );
    url.searchParams.append("section", section);
    url.searchParams.append("subject", subject);
    url.searchParams.append("year", year);
    url.searchParams.append("semester", parseSemester(semester));

    fetch(url)
      .then((response) => {
        if (!response.ok)
          throw new Error(`HTTP error! status: ${response.status}`);
        return response.json();
      })
      .then((data) => setStudents(data.students || []))
      .catch((err) => console.error("Error fetching students:", err));
  }, [section, subject, year, semester]);

  console.log("students:", students);

  return (
    <div className="class-record-container">
      <table className="class-record-table">
        <thead>
          <tr>
            <th>STUDENT IDS</th>
            <th>STUDENTS' NAMES</th>
            <th>SQ1</th>
            <th>SQ2</th>
            <th>SQ3</th>
            <th>SQ4</th>
            <th>SQ5</th>
            <th>SQ6</th>
            <th>SQ7</th>
            <th>LQ1</th>
            <th>LQ2</th>
            <th>EXAM</th>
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
              <td>{s.sq1}</td>
              <td>{s.sq2}</td>
              <td>{s.sq3}</td>
              <td>{s.sq4}</td>
              <td>{s.sq5}</td>
              <td>{s.sq6}</td>
              <td>{s.sq7}</td>
              <td>{s.lq1}</td>
              <td>{s.lq2}</td>
              <td>{s.exam}</td>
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
