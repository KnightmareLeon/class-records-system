import { use, useEffect, useState } from "react";
import { useTitle } from "../context/TitleContext";

import SubjectCard from "../components/dashboard/SubjectCard.jsx";
import SubjectRow from "../components/dashboard/SubjectRow.jsx";
import AddSubject from "../components/dashboard/AddSubject.jsx";
import DuplicateSectionDialog from "../components/dashboard/DuplicateSectionDialog.jsx";
import StatusDialog from "../components/utils/StatusDialog.jsx";

import GridIcon from "../assets/GridIcon.svg";
import ListIcon from "../assets/ListIcon.svg";

import './Dashboard.css'

function Dashboard() {
  const [subjects, setSubjects] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [filterOptions, setFilterOptions] = useState([]);
  const [filteredSubjects, setFilteredSubjects] = useState([]);
  const [viewMode, setViewMode] = useState('grid');
  const [openMenuId, setOpenMenuId] = useState(null);

  /*STATES FOR DUPLICATION */
  const [ sectionToBeDuplicated, setSectionToBeDuplicated ] = useState(null);
  const [ isDupModalOpen, setDupModalOpen ] = useState(false);
  const [ academicYears, setAcademicYears ] = useState([]);

  /*STATUS DIALOG STATES */
  const [ statusDialogOpen, setStatusDialogOpen ] = useState(false);
  const [ statusText, setStatusText ] = useState('');

  const { setTitle } = useTitle();

  // Fetch API Route
  useEffect(() => {
    setTitle("Dashboard");
    fetchSections();
    fetch("/api/section/academic_years")
      .then(response => response.json())
      .then(
        data => {
          setAcademicYears(data.academic_years);
      })
      .catch(error => console.error("Error:", error));
  }, []);

  const fetchSections = async () =>{
    fetch("/api/section")
      .then((response) => response.json())
      .then((data) => {
        setSubjects(data.subjects);
        const filters = [...new Set(data.subjects.map(s => `${s.academic_year} ${s.semester}`))].sort();
        setFilterOptions(filters);
        setSelectedFilter('all');
        setFilteredSubjects(data.subjects);
      });
    }

  const handleDuplicate = (section) => {
    setSectionToBeDuplicated(section);
    setDupModalOpen(true);
  };

  const handleDuplicateSubmit = async (form) => {
    const academic_year = form.academic_year;
    const semester = form.semester;
    const section_code = form.section_code;
    const subject_code = form.subject_code;
    const include_asmts = form.include_asmts;
    try {
      const response = await fetch(
        `/api/section/${sectionToBeDuplicated.academic_year}/${sectionToBeDuplicated.semester}/${sectionToBeDuplicated.section_code}/${sectionToBeDuplicated.subject_code}/duplicate`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            academic_year,
            semester,
            section_code,
            subject_code,
            include_asmts
          })
        }
      );

      const data = await response.json();

      await fetchSections();

      setSectionToBeDuplicated(null);
      setDupModalOpen(false);
      setSelectedFilter('all');
      
      setStatusText(data.message);
      setStatusDialogOpen(true);
    } catch (error) {
      alert(error);
    }
  }

  return (
    <div>
      <div className="filter-container">
        <label htmlFor="filter">Academic Year & Semester:</label>
        <select
          id="filter"
          value={selectedFilter}
          onChange={(e) =>{
            setSelectedFilter(e.target.value);
            setFilteredSubjects(
              selectedFilter === 'all'
              ? subjects
              : subjects.filter(subject => `${subject.academic_year} ${subject.semester}` === selectedFilter)
            )
          }}>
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
      <StatusDialog
        isOpen={statusDialogOpen}
        onClose={() => {
          setStatusDialogOpen(false);
          setStatusText('');
        }}
        text={statusText}
        title={'Duplicate Status'}
      >
      </StatusDialog>
    </div>
  );
}

export default Dashboard;