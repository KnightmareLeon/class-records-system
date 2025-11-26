import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './SubjectCard.css';
import TripleDots from '../../assets/TripleDots.svg';
import SubjectIcon1 from '../../assets/SubjectIcon1.svg';
import SubjectIcon2 from '../../assets/SubjectIcon2.svg';
import SubjectIcon3 from '../../assets/SubjectIcon3.svg';
import SubjectIcon4 from '../../assets/SubjectIcon4.svg';

function SubjectCard({ subject, index, isMenuOpen, onMenuToggle, onDuplicate }) {
  const navigate = useNavigate();
  const colors = ['#A51D22', '#2563EB', '#9333EA', '#16A34A', '#4F46E5', '#EC4899'];
  const bgColor = colors[index % colors.length];

  const icons = [SubjectIcon1, SubjectIcon2, SubjectIcon3, SubjectIcon4];
  const icon = icons[index % icons.length];

  const menuRef = useRef(null);

  // Allows for menu to disappear when clicking anywhere else from the page
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        if (isMenuOpen) {
          onMenuToggle();
        }
      }
    };

    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isMenuOpen, onMenuToggle]);

  // Only a single menu instance to be shown
  const handleMenuClick = (e) => {
    e.stopPropagation();
    onMenuToggle();
  };

  // Routes for menu options
  // NOTE: Please add menu routes for DUPLICATE and DELETE operations
  const handleMenuAction = (action) => {
    if (action === 'Edit') {
      navigate(`/section/edit/${subject.academic_year}/${subject.semester}/${encodeURIComponent(subject.section_code)}/${encodeURIComponent(subject.subject_code)}`);
    } else if (action === 'Duplicate') {
      onDuplicate(subject);
    } else if (action === 'Delete') {
      alert('Deleting subject');
    }
    onMenuToggle();
  };

  // Route for going to subject/class record page.
  // NOTE: Please modify this to include the subject primary key from db
  const handleCardClick = () => {
    navigate(`/section/${subject.academic_year}/${subject.semester}/${encodeURIComponent(subject.section_code)}/${encodeURIComponent(subject.subject_code)}`);
  };

  return (
    <div className="subject-card" onClick={handleCardClick}>
      <div className="subject-card-header" style={{ backgroundColor: bgColor }}>
        <h2 className="subject-code">{subject.subject_code}</h2>
        <p className="section-code">{subject.section_code}</p>
        <p className="academic-info">
          A.Y. {subject.academic_year} {subject.semester}
        </p>
      </div>

      <div className="subject-card-body">
        <div className="subject-icon-wrapper">
          <img src={icon} alt="Subject" className="subject-icon" />
        </div>

        <div className="menu-container" ref={menuRef}>
          <button className="menu-button" onClick={handleMenuClick}>
            <img src={TripleDots} alt="Options" className="menu-icon" />
          </button>

          {isMenuOpen && (
            <div className="dropdown-menu" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => handleMenuAction('Edit')}>Edit</button>
              <button onClick={() => handleMenuAction('Duplicate')}>Duplicate</button>
              <button onClick={() => handleMenuAction('Delete')}>Delete</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SubjectCard;