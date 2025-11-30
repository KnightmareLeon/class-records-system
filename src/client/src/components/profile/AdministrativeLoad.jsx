import React, { useState, useEffect } from "react";
import "../../pages/ProfilePage.css";

export default function AdministrativeLoad() {
  const [sections, setSections] = useState([]);

  // Fetch API Route
  useEffect(() => {
    fetchSections();
  }, []);

  const fetchSections = async () => {
    fetch("/api/section")
      .then((response) => response.json())
      .then((data) => {
        // Expect: data.subjects = array of sections
        setSections(
          data.subjects.map((s) => ({
            code: s.subject_code,        // course id
            section: s.section_code,     // section code
            title: s.subject_name        // course title
          }))
        );
      })
      .catch((err) => console.error("Error:", err));
  };

  return (
    <section className="admin-load card">
      <h2>Administrative Load</h2>
      <hr className="section-divider" />
      <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>Course Code</th>
            <th>Section</th>
            <th>Course Title</th>
          </tr>
        </thead>

        <tbody>
          {sections.map((item, idx) => (
            <tr key={idx}>
              <td>{item.code}</td>
              <td>{item.section}</td>
              <td>{item.title}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </section>
  );
}
