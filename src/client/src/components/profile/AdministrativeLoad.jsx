import React, { useState, useEffect } from "react";
import "../../pages/ProfilePage.css";

export default function AdministrativeLoad() {
  const [subjects, setSubjects] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [filterOptions, setFilterOptions] = useState([]);
  const [filteredSubjects, setFilteredSubjects] = useState([]);

  useEffect(() => {
    fetchSections();
  }, []);

  const fetchSections = () => {
    fetch("/api/section")
      .then((response) => response.json())
      .then((data) => {
        setSubjects(data.subjects);

        const filters = [
          ...new Set(
            data.subjects.map((s) => `${s.academic_year} ${s.semester}`)
          ),
        ].sort();

        setFilterOptions(filters);
        setFilteredSubjects(data.subjects);
      })
      .catch((err) => console.error("Error:", err));
  };

  return (
    <section className="admin-load card">
      <h2>Administrative Load</h2>

      <div className="admin-load-filter">
        <label htmlFor="filter">Academic Year & Semester:</label>
        <select
          id="filter"
          value={selectedFilter}
          onChange={(e) => {
            const value = e.target.value;
            setSelectedFilter(value);
            setFilteredSubjects(
              value === "all"
                ? subjects
                : subjects.filter(
                    (s) => `${s.academic_year} ${s.semester}` === value
                  )
            );
          }}
        >
          <option value="all">All</option>
          {filterOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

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
            {filteredSubjects.map((s, idx) => (
              <tr key={idx}>
                <td>{s.subject_code}</td>
                <td>{s.section_code}</td>
                <td>{s.subject_name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
