import React, { useEffect, useState } from "react";

import SubjectCard from "../components/dashboard/SubjectCard.jsx";
import SubjectRow from "../components/dashboard/SubjectRow.jsx";
import AddSubject from "../components/dashboard/AddSubject.jsx";

import GridIcon from "../assets/GridIcon.svg";
import ListIcon from "../assets/ListIcon.svg";

import './Dashboard.css'

function Dashboard() {
  const [subjects, setSubjects] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [filterOptions, setFilterOptions] = useState([]);
  const [viewMode, setViewMode] = useState('grid');
  const [openMenuId, setOpenMenuId] = useState(null);

  useEffect(() => {
    fetch("http://127.0.0.1:5000/get_subjects")
      .then((response) => response.json())
      .then((data) => {
        setSubjects(data.subjects);
        const filters = [...new Set(data.subjects.map(s => `${s.academic_year} ${s.semester}`))].sort();
        setFilterOptions(filters);
      });
  }, []);

  const handleAddSubject = () => {
    alert("Redirecting to subject form");
  };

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

        <div className="view-toggle">
          <button
            className={`toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => {
              setViewMode('grid');
              setOpenMenuId(null);
            }}
            title="Grid View">
            <img src={GridIcon} alt=""/>
          </button>
          <button
            className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => {
              setViewMode('list');
              setOpenMenuId(null);
            }}
            title="List View">
            <img src={ListIcon} alt="" />
          </button>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="subject-cards-container">
          <AddSubject onAddClick={handleAddSubject} variant="card" />
          {filteredSubjects.map((subject, index) => (
            <SubjectCard
              key={index}
              subject={subject}
              index={index}
              isMenuOpen={openMenuId === index}
              onMenuToggle={() => setOpenMenuId(openMenuId === index ? null : index)}
            />
          ))}
        </div>
      ) : (
        <div className="subject-list-container">
          <AddSubject onAddClick={handleAddSubject} variant="row" />
          {filteredSubjects.map((subject, index) => (
            <SubjectRow
              key={index}
              subject={subject}
              index={index}
              isMenuOpen={openMenuId === `row-${index}`}
              onMenuToggle={() => setOpenMenuId(openMenuId === `row-${index}` ? null : `row-${index}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default Dashboard;