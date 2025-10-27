import React, { useEffect, useState } from "react";

import SubjectCard from "../components/dashboard/SubjectCard.jsx";

import './Dashboard.css'

function Dashboard() {
  const [subjects, setSubjects] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [filterOptions, setFilterOptions] = useState([]);

  useEffect(() => {
    fetch("http://127.0.0.1:5000/get_subjects")
      .then((response) => response.json())
      .then((data) => {
        setSubjects(data.subjects);
        const filters = [...new Set(data.subjects.map(s => `${s.academic_year} ${s.semester}`))].sort();
        setFilterOptions(filters);
      });
  }, []);

  const filteredSubjects = selectedFilter === 'all'
    ? subjects
    : subjects.filter(subject => `${subject.academic_year} ${subject.semester}` === selectedFilter);

  return (
    <div>
      <div className="filter-container">
        <label htmlFor="filter">Academic Year & Semester:</label>
        <select
          id="filter"
          value={selectedFilter}
          onChange={(e) => setSelectedFilter(e.target.value)}>
          <option value="all">All</option>
          {filterOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
      <div className="subject-cards-container">
        {filteredSubjects.map((subject, index) => (
          <SubjectCard key={index} subject={subject} index={index} />
        ))}
      </div>
    </div>
  );
}

export default Dashboard;