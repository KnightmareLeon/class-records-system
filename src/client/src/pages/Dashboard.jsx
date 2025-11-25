import { use, useEffect, useState } from "react";
import { useTitle } from "../context/TitleContext";

import SubjectCard from "../components/dashboard/SubjectCard.jsx";
import SubjectRow from "../components/dashboard/SubjectRow.jsx";
import AddSubject from "../components/dashboard/AddSubject.jsx";
import DuplicateSectionDialog from "../components/dashboard/DuplicateSectionDialog.jsx";

import GridIcon from "../assets/GridIcon.svg";
import ListIcon from "../assets/ListIcon.svg";

import './Dashboard.css'

function Dashboard() {
  const [subjects, setSubjects] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [filterOptions, setFilterOptions] = useState([]);
  const [viewMode, setViewMode] = useState('grid');
  const [openMenuId, setOpenMenuId] = useState(null);

  /*STATES FOR DUPLICATION */
  const [ sectionToBeDuplicated, setSectionToBeDuplicated ] = useState(null);
  const [ isDupModalOpen, setDupModalOpen ] = useState(false);
  const [ academicYears, setAcademicYears ] = useState([]);

  const { setTitle } = useTitle();
  
  useEffect(() => {
    setTitle("Dashboard");
  }, []);

  // Fetch API Route
  useEffect(() => {
    fetch("/api/section")
      .then((response) => response.json())
      .then((data) => {
        setSubjects(data.subjects);
        const filters = [...new Set(data.subjects.map(s => `${s.academic_year} ${s.semester}`))].sort();
        setFilterOptions(filters);
      });
    fetch("/api/section/academic_years")
      .then(response => response.json())
      .then(
        data => {
          setAcademicYears(data.academic_years);
      })
      .catch(error => console.error("Error:", error));
  }, []);

  // Filter subjects to be displayed based on selection
  const filteredSubjects = selectedFilter === 'all'
    ? subjects
    : subjects.filter(subject => `${subject.academic_year} ${subject.semester}` === selectedFilter);

  const handleDuplicate = (section) => {
    setSectionToBeDuplicated(section);
    setDupModalOpen(true);
  };

  const handleDuplicateSubmit = (form) => {
    alert(`Adding ${form.subject_code} ${form.section_code}, A.Y. ${form.academic_year} ${form.semester}, while including assessments?${form.include_asmts}`)
    setSectionToBeDuplicated(null);
    setDupModalOpen(false);
  }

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
          <AddSubject variant="card" />
          {filteredSubjects.map((subject, index) => (
            <SubjectCard
              key={index}
              subject={subject}
              index={index}
              isMenuOpen={openMenuId === index}
              onMenuToggle={() => setOpenMenuId(openMenuId === index ? null : index)}
              onDuplicate={handleDuplicate}
            />
          ))}
        </div>
      ) : (
        <div className="subject-list-container">
          <AddSubject variant="row" />
          {filteredSubjects.map((subject, index) => (
            <SubjectRow
              key={index}
              subject={subject}
              index={index}
              isMenuOpen={openMenuId === `row-${index}`}
              onMenuToggle={() => setOpenMenuId(openMenuId === `row-${index}` ? null : `row-${index}`)}
              onDuplicate={handleDuplicate}
            />
          ))}
        </div>
      )}
      <DuplicateSectionDialog
        section={sectionToBeDuplicated}
        isOpen={isDupModalOpen}
        onClose={() => {
          setSectionToBeDuplicated(null);
          setDupModalOpen(false);
        }}
        academicYears={academicYears}
        onSubmit={handleDuplicateSubmit}
      >
      </DuplicateSectionDialog>
    </div>
  );
}

export default Dashboard;