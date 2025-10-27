import React from 'react';
import './SubjectRow.css';
import TripleDots from '../../assets/TripleDots.svg';
import SubjectIcon1 from '../../assets/SubjectIcon1.svg';
import SubjectIcon2 from '../../assets/SubjectIcon2.svg';
import SubjectIcon3 from '../../assets/SubjectIcon3.svg';
import SubjectIcon4 from '../../assets/SubjectIcon4.svg';

function SubjectRow({ subject, index}) {
    const icons = [SubjectIcon1, SubjectIcon2, SubjectIcon3, SubjectIcon4];
    const icon = icons[index % icons.length];

    return (
        <div className="subject-row">
            <div className="row-content">
                <div className="row-item">
                    <img src={icon} alt="Subject" className="subject-icon" />
                </div>
                <div className="row-item">
                    <p className="row-label">Subject Code</p>
                    <p className="row-value">{subject.course_code}</p>
                </div>
                <div className="row-item">
                    <p className="row-label">Section Code</p>
                    <p className="row-value">{subject.section_code}</p>
                </div>
                <div className="row-item">
                    <p className="row-label">Academic Year & Semester</p>
                    <p className="row-value">A.Y. {subject.academic_year} {subject.semester}</p>
                </div>
            </div>

            <div className="row-menu-container">
                <button className="row-menu-button">
                    <img src={TripleDots} alt="Options"/>
                </button>
            </div>
        </div>
    );
}

export default SubjectRow;