import { useState, useEffect } from 'react';
import './AssessmentTab.css';

import TrashIcon from "../assets/TrashIcon.svg";
import EditIcon from "../assets/EditIcon.svg";

export default function AssessmentTab() {
    const [assessments, setAssessments] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [assessmentToDelete, setAssessmentToDelete] = useState(null);

    // Fetch assessments from database
    useEffect(() => {
        fetchAssessments();
    }, []);

    const fetchAssessments = async () => {
        const sectionCode = 'CS3';
        const academicYear = '2024-2025';
        const semester = 1;

        const params = new URLSearchParams({
            section_code: sectionCode,
            academic_year: academicYear,
            semester: semester
        });

        const response = await fetch(`http://127.0.0.1:5000/assessments?${params}`);

        if (!response.ok) {
            throw new Error(`HTTP error status: ${response.status}`);
        }

        const data = await response.json();
        console.log('Fetched assessments:', data);
        setAssessments(data);
    };

    const openDeleteModal = (assessment) => {
        setAssessmentToDelete(assessment);
        setShowDeleteModal(true);
    };

    const closeDeleteModal = () => {
        setShowDeleteModal(false);
        setAssessmentToDelete(null);
    };

    const confirmDelete = async () => {
        if (!assessmentToDelete) return;

        const response = await fetch('http://127.0.0.1:5000/delete-assessment', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                title: assessmentToDelete.title,
                section_code: assessmentToDelete.section_code,
                academic_year: assessmentToDelete.academic_year,
                semester: assessmentToDelete.semester
            })
        });

        const data = await response.json();

        if (response.ok) {
            setAssessments(assessments.filter(a => 
                !(a.title === assessmentToDelete.title && 
                    a.section_code === assessmentToDelete.section_code && 
                    a.academic_year === assessmentToDelete.academic_year &&
                    a.semester === assessmentToDelete.semester)
            ));
            closeDeleteModal();
        } else {
            alert(`Error: ${data.message}`);
        }
    };

    const filteredAssessments = assessments.filter(a =>
        a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="assessment-container">
            {/* Search Bar */}
            <div className="search-bar-container">
                <label htmlFor="search">Search:</label>
                <input
                    id="search"
                    type="text"
                    placeholder=""
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                />
            </div>

            {/* Table */}
            <div className="table-wrapper">
                <table className="assessment-table">
                    <thead>
                        <tr className="table-header">
                            <th>TITLE</th>
                            <th>DESCRIPTION</th>
                            <th>ASSESSMENT TYPE</th>
                            <th>GROUP TITLE</th>
                            <th>MAX SCORE</th>
                            <th>BENCHMARK</th>
                            <th>DATE TAKEN</th>
                            <th>ACTIONS</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredAssessments.length > 0 ? (
                            filteredAssessments.map((assessment, index) => (
                                <tr
                                    key={`${assessment.title}-${assessment.section_code}-${assessment.academic_year}-${assessment.semester}`}
                                    className={index % 2 === 0 ? 'table-row-white' : 'table-row-gray'}
                                >
                                    <td>{assessment.title}</td>
                                    <td>{assessment.description}</td>
                                    <td>{assessment.type}</td>
                                    <td>{assessment.group_title}</td>
                                    <td>{assessment.max_score}</td>
                                    <td>{assessment.benchmark || '-'}</td>
                                    <td>{new Date(assessment.date_taken).toLocaleDateString()}</td>
                                    <td className="actions-cell">
                                        <button
                                            className="action-btn edit-btn"
                                            title="Edit"
                                        >
                                            <img src={EditIcon} alt="Edit" />
                                        </button>
                                        <button
                                            className="action-btn delete-btn"
                                            title="Delete"
                                            onClick={() => openDeleteModal(assessment)}
                                        >
                                            <img src={TrashIcon} alt="Delete" />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="8" className="no-data">
                                    No assessments found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Add Assessment Button */}
            <div className="button-container">
                <button className="btn-add-assessment">
                    Add Assessment
                </button>
            </div>

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <button className="modal-close" onClick={closeDeleteModal}>✕</button>
                        <h2>Delete assessment confirmation</h2>
                        <p>
                            Are you sure you want to delete this assessment? All succeeding records and student scores under this assessment will also be deleted. Please make sure you want to delete this subject.
                        </p>
                        <div className="modal-buttons">
                            <button className="btn-delete" onClick={confirmDelete}>
                                Delete
                            </button>
                            <button className="btn-cancel" onClick={closeDeleteModal}>
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}