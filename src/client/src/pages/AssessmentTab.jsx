import { useState, useEffect } from 'react';
import './AssessmentTab.css';

import TrashIcon from "../assets/TrashIcon.svg";
import EditIcon from "../assets/EditIcon.svg";

export default function AssessmentTab() {
    const [assessments, setAssessments] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    // Fetch assessments from database
    useEffect(() => {
        fetchAssessments();
    }, []);

    const fetchAssessments = async () => {
        try {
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
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log('Fetched assessments:', data);
            setAssessments(data);
        } catch (error) {
            console.error('Error fetching assessments:', error);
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
                                    key={`${assessment.assessment_id}-${assessment.section_code}-${assessment.academic_year}`}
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

            {/* Modal Component */}
            {/* <AssessmentModal
                isOpen={showModal}
                onClose={handleCloseModal}
                onSubmit={handleFormSubmit}
                formData={formData}
                onFormChange={handleFormChange}
            /> */}
        </div>
    );
}