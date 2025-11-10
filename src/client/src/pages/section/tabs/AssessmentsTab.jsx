import { useState, useEffect } from 'react';
import './AssessmentsTab.css';

import TrashIcon from "../../../assets/TrashIcon.svg";
import EditIcon from "../../../assets/EditIcon.svg";
import CheckIcon from "../../../assets/checkbox.svg";
import EmptyIcon from "../../../assets/unchecked.svg";

export default function AssessmentsTab({ academic_year, semester, section_code, subject_code }) {
    const [assessments, setAssessments] = useState([]);
    const [learningOutcomes, setLearningOutcomes] = useState([]);
    const [assessmentGroups, setAssessmentGroups] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [assessmentToDelete, setAssessmentToDelete] = useState(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [assessmentToEdit, setAssessmentToEdit] = useState(null);

    const [showDuplicateError, setShowDuplicateError] = useState(false);
    const [showOutcomeError, setShowOutcomeError] = useState(false);
    const [showMissingFieldError, setShowMissingFieldError] = useState(false);
    const [showBenchmarkError, setShowBenchmarkError] = useState(false);

    const [formData, setFormData] = useState({
        title: '',
        date_held: '',
        max_score: '',
        benchmark: '',
        type: '',
        group_title: '',
        description: '',
        selectedOutcomes: []
    });

    // HELPER FUNCTION TO TURN STRING SEMESTER TO INT
    const getSemesterNumber = (sem) => {
        if (typeof sem === 'string') {
            const lower = sem.toLowerCase();
            if (lower.includes('summer')) return 3;

            const num = sem.split(' ')[0];
            return parseInt(num);
        }
        return sem;
    };

    // FETCH ASSESSMENT FROM DATABASE
    useEffect(() => {
        fetchAssessments();
    }, [academic_year, semester, section_code, subject_code]);

    const fetchAssessments = async () => {
        try {
            const semesterNumber = getSemesterNumber(semester);

            const params = new URLSearchParams({
                section_code: section_code,
                academic_year: academic_year,
                semester: semesterNumber,
                subject_code: subject_code
            });

            const response = await fetch(`http://127.0.0.1:5000/assessments?${params}`);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            setAssessments(data.assessments);
            setLearningOutcomes(data.learning_outcomes);
            setAssessmentGroups(data.assessment_groups || []);
        } catch (error) {
            console.error('Error fetching assessments:', error);
        }
    };

    // ADD ASSESSMENT MODAL
    const openAddModal = () => {
        setFormData({
            title: '',
            date_held: new Date().toISOString().split('T')[0],
            max_score: '',
            benchmark: '',
            type: '',
            group_title: '',
            description: '',
            selectedOutcomes: []
        });
        setShowAddModal(true);
    };

    const closeAddModal = () => {
        setShowAddModal(false);
        setShowDuplicateError(false);
        setShowOutcomeError(false);
        setShowMissingFieldError(false);
        setShowBenchmarkError(false);
        setFormData({
            title: '',
            date_held: '',
            max_score: '',
            benchmark: '',
            type: '',
            group_title: '',
            description: '',
            selectedOutcomes: []
        });
    };

    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (name === 'title' && showDuplicateError) {
            setShowDuplicateError(false);
        }

        if (name === 'benchmark' && showBenchmarkError) {
            setShowBenchmarkError(false);
        }
    };

    const handleOutcomeChange = (outcomeCode) => {
        setFormData(prev => ({
            ...prev,
            selectedOutcomes: prev.selectedOutcomes.includes(outcomeCode)
                ? prev.selectedOutcomes.filter(oc => oc !== outcomeCode)
                : [...prev.selectedOutcomes, outcomeCode]
        }));

        if (showOutcomeError) {
            setShowOutcomeError(false);
        }
    };

    const handleAddAssessment = async () => {
        if (!formData.title || !formData.date_held || !formData.max_score || !formData.benchmark || !formData.type || !formData.group_title || !formData.description) {
            setShowMissingFieldError(true);
            return;
        }

        if (!formData.selectedOutcomes || formData.selectedOutcomes.length === 0) {
            setShowOutcomeError(true);
            return;
        }

        if (parseFloat(formData.benchmark) > 100) {
            setShowBenchmarkError(true);
            return;
        }

        const isDuplicate = assessments.some(
            assessment => assessment.title.toLowerCase() === formData.title.toLowerCase().trim()
        );

        if (isDuplicate) {
            setShowDuplicateError(true);
            return;
        }

        try {
            const semesterNumber = getSemesterNumber(semester);

            const response = await fetch('http://127.0.0.1:5000/add-assessment', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title: formData.title,
                    date_held: formData.date_held,
                    description: formData.description,
                    max_score: parseInt(formData.max_score),
                    benchmark: parseFloat(formData.benchmark),
                    type: formData.type,
                    group_title: formData.group_title,
                    section_code: section_code,
                    academic_year: academic_year,
                    semester: semesterNumber,
                    subject_code: subject_code,
                    selectedOutcomes: formData.selectedOutcomes
                })
            });

            const data = await response.json();

            if (response.ok) {
                closeAddModal();
                fetchAssessments();
                alert('Assessment added successfully');
            } else {
                alert(`Error: ${data.message}`);
            }
        } catch (error) {
            console.error('Error adding assessment:', error);
            alert('Failed to add assessment');
        }
    };

    // DELETE ASSESSMENT MODAL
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

        try {
            const semesterNumber = getSemesterNumber(assessmentToDelete.semester);

            const response = await fetch('http://127.0.0.1:5000/delete-assessment', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title: assessmentToDelete.title,
                    section_code: assessmentToDelete.section_code,
                    academic_year: assessmentToDelete.academic_year,
                    semester: semesterNumber,
                    subject_code: assessmentToDelete.subject_code
                })
            });

            const data = await response.json();

            if (response.ok) {
                setAssessments(assessments.filter(a =>
                    !(a.title === assessmentToDelete.title &&
                        a.section_code === assessmentToDelete.section_code &&
                        a.academic_year === assessmentToDelete.academic_year &&
                        a.semester === assessmentToDelete.semester &&
                        a.subject_code === assessmentToDelete.subject_code)
                ));
                closeDeleteModal();
                alert('Assessment deleted successfully');
            } else {
                alert(`Error: ${data.message}`);
            }
        } catch (error) {
            console.error('Error deleting assessment:', error);
            alert('Failed to delete assessment');
        }
    };

    // EDIT ASSESSMENT MODAL
    const openEditModal = (assessment) => {
        setAssessmentToEdit(assessment);
        setFormData({
            title: assessment.title,
            date_held: assessment.date_taken,
            max_score: assessment.max_score,
            benchmark: assessment.benchmark,
            type: assessment.type,
            group_title: assessment.group_title,
            description: assessment.description,
            selectedOutcomes: assessment.linked_outcomes || []
        });
        setShowEditModal(true);
    };

    const closeEditModal = () => {
        setShowEditModal(false);
        setAssessmentToEdit(null);
        setFormData({
            title: '',
            date_held: '',
            max_score: '',
            benchmark: '',
            type: '',
            group_title: '',
            description: '',
            selectedOutcomes: []
        });
    };

    const handleEditAssessment = async () => {
        if (!formData.title || !formData.date_held || !formData.max_score || !formData.benchmark || !formData.type || !formData.group_title || !formData.description) {
            alert('Please fill in all fields');
            return;
        }

        if (!formData.selectedOutcomes || formData.selectedOutcomes.length === 0) {
            alert('Please select at least one learning outcome');
            return;
        }

        try {
            const semesterNumber = getSemesterNumber(semester);

            const response = await fetch('http://127.0.0.1:5000/edit-assessment', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    old_title: assessmentToEdit.title,
                    title: formData.title,
                    date_held: formData.date_held,
                    description: formData.description,
                    max_score: parseInt(formData.max_score),
                    benchmark: parseFloat(formData.benchmark),
                    type: formData.type,
                    group_title: formData.group_title,
                    section_code: section_code,
                    academic_year: academic_year,
                    semester: semesterNumber,
                    subject_code: subject_code,
                    selectedOutcomes: formData.selectedOutcomes
                })
            });

            const data = await response.json();

            if (response.ok) {
                closeEditModal();
                fetchAssessments();
                alert('Assessment updated successfully');
            } else {
                alert(`Error: ${data.message}`);
            }
        } catch (error) {
            console.error('Error editing assessment:', error);
            alert('Failed to edit assessment');
        }
    };

    const filteredAssessments = assessments.filter(a =>
        a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="assessment-container">
            {/* SEARCH BAR */}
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

            {/* ASSESSMENT TABLE */}
            <div className="table-wrapper">
                <table className="assessment-table">
                    <thead>
                        <tr className="table-header">
                            <th>TITLE</th>
                            <th>ASSESSMENT TYPE</th>
                            <th>DESCRIPTION</th>
                            <th>ASSESSMENT GROUP</th>
                            <th>MAX SCORE</th>
                            <th>BENCHMARK</th>
                            <th>DATE HELD</th>
                            {learningOutcomes.map(lo => (
                                <th key={lo.code}>LO{lo.code}</th>
                            ))}
                            <th>ACTIONS</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredAssessments.length > 0 ? (
                            filteredAssessments.map((assessment, index) => (
                                <tr
                                    key={`${assessment.title}-${assessment.section_code}-${assessment.academic_year}-${assessment.semester}-${assessment.subject_code}`}
                                    className={index % 2 === 0 ? 'table-row-white' : 'table-row-gray'}
                                >
                                    <td>{assessment.title}</td>
                                    <td>{assessment.type}</td>
                                    <td>{assessment.description}</td>
                                    <td>{assessment.group_title}</td>
                                    <td>{assessment.max_score}</td>
                                    <td>{assessment.benchmark}</td>
                                    <td>{new Date(assessment.date_taken).toLocaleDateString()}</td>
                                    {learningOutcomes.map(lo => (
                                        <td key={lo.code} className="checkbox-cell">
                                            {(assessment.linked_outcomes || []).includes(lo.code) ? (
                                                <img src={CheckIcon} alt="Checked" className="check-icon" />
                                            ) : (
                                                <img src={EmptyIcon} alt="Unchecked" className="empty-icon" />
                                            )}
                                        </td>
                                    ))}
                                    <td>
                                        <div className="actions-cell">
                                            <button className="action-btn edit-btn" title="Edit" onClick={() => openEditModal(assessment)}>
                                                <img src={EditIcon} alt="Edit" />
                                            </button>
                                            <button className="action-btn delete-btn" title="Delete" onClick={() => openDeleteModal(assessment)}>
                                                <img src={TrashIcon} alt="Delete" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={8 + learningOutcomes.length} className="no-data">
                                    No assessments found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* ADD ASSESSMENT BUTTON */}
            <div className="button-container">
                <button className="btn-add-assessment" onClick={openAddModal}>
                    Add Assessment
                </button>
            </div>

            {/* DELETE ASSESSMENT MODAL */}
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

            {/* ADD ASSESSMENT MODAL */}
            {showAddModal && (
                <div className="modal-overlay">
                    <div className="modal-content modal-add">
                        <button className="modal-close" onClick={closeAddModal}>✕</button>
                        <h2>Add an assessment</h2>

                        <div className="form-section">
                            <h3>
                                Assessment details
                                {showMissingFieldError && (
                                    <span className="error-message-inline"> Please fill in all the required fields</span>
                                )}
                            </h3>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>
                                        Title
                                        {showDuplicateError && (
                                            <span className="error-message-inline"> This assessment title already exists</span>
                                        )}
                                    </label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleFormChange}
                                        placeholder=""
                                        className={showDuplicateError ? 'input-error' : ''}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Date Held</label>
                                    <input
                                        type="date"
                                        name="date_held"
                                        value={formData.date_held}
                                        onChange={handleFormChange}
                                        placeholder=""
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Max Score</label>
                                    <input
                                        type="number"
                                        name="max_score"
                                        value={formData.max_score}
                                        onChange={handleFormChange}
                                        placeholder=""
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>
                                        Benchmark
                                        {showBenchmarkError && (
                                            <span className="error-message-inline">Should not exceed 100.</span>
                                        )}
                                    </label>
                                    <input
                                        type="number"
                                        name="benchmark"
                                        value={formData.benchmark}
                                        onChange={handleFormChange}
                                        placeholder=""
                                        className={showBenchmarkError ? 'input-error' : ''}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Type</label>
                                    <input
                                        type="text"
                                        name="type"
                                        value={formData.type}
                                        onChange={handleFormChange}
                                        placeholder=""
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Assessment Group</label>
                                    <select
                                        name="group_title"
                                        value={formData.group_title}
                                        onChange={handleFormChange}
                                        className="form-select"
                                        required>
                                        <option value="">Select a group</option>
                                        {assessmentGroups.map(group => (
                                            <option key={group.group_title} value={group.group_title}>
                                                {group.group_title}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Description</label>
                                <input
                                    type="text"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleFormChange}
                                    placeholder=""
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-section">
                            <h3>
                                Learning outcomes
                                {showOutcomeError && (
                                    <span className="error-message-inline"> Please select at least one learning outcome</span>
                                )}
                            </h3>
                            {learningOutcomes.map(lo => (
                                <div key={lo.code} className="outcome-item">
                                    <label className="outcome-label">
                                        <strong>LO{lo.code}:</strong> {lo.description}
                                    </label>
                                    <input
                                        type="checkbox"
                                        checked={formData.selectedOutcomes.includes(lo.code)}
                                        onChange={() => handleOutcomeChange(lo.code)}
                                        className="outcome-checkbox"
                                        required
                                    />
                                </div>
                            ))}
                        </div>

                        <div className="modal-buttons">
                            <button className="btn-done" onClick={handleAddAssessment}>
                                Done
                            </button>
                            <button className="btn-cancel" onClick={closeAddModal}>
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* EDIT ASSESSMENT MODAL */}
            {showEditModal && (
                <div className="modal-overlay">
                    <div className="modal-content modal-add">
                        <button className="modal-close" onClick={closeEditModal}>✕</button>
                        <h2>Edit assessment</h2>

                        <div className="form-section">
                            <h3>Assessment details</h3>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Title</label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleFormChange}
                                        placeholder=""
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Date Held</label>
                                    <input
                                        type="date"
                                        name="date_held"
                                        value={formData.date_held}
                                        onChange={handleFormChange}
                                        placeholder=""
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Max Score</label>
                                    <input
                                        type="number"
                                        name="max_score"
                                        value={formData.max_score}
                                        onChange={handleFormChange}
                                        placeholder=""
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Benchmark</label>
                                    <input
                                        type="number"
                                        name="benchmark"
                                        value={formData.benchmark}
                                        onChange={handleFormChange}
                                        placeholder=""
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Type</label>
                                    <input
                                        type="text"
                                        name="type"
                                        value={formData.type}
                                        onChange={handleFormChange}
                                        placeholder=""
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Assessment Group</label>
                                    <select
                                        name="group_title"
                                        value={formData.group_title}
                                        onChange={handleFormChange}
                                        className="form-select"
                                        required>
                                        <option value="">Select a group</option>
                                        {assessmentGroups.map(group => (
                                            <option key={group.group_title} value={group.group_title}>
                                                {group.group_title} ({group.weight}%)
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Description</label>
                                <input
                                    type="text"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleFormChange}
                                    placeholder=""
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-section">
                            <h3>Learning outcomes</h3>
                            {learningOutcomes.map(lo => (
                                <div key={lo.code} className="outcome-item">
                                    <label className="outcome-label">
                                        <strong>LO{lo.code}:</strong> {lo.description}
                                    </label>
                                    <input
                                        type="checkbox"
                                        checked={formData.selectedOutcomes.includes(lo.code)}
                                        onChange={() => handleOutcomeChange(lo.code)}
                                        className="outcome-checkbox"
                                        required
                                    />
                                </div>
                            ))}
                        </div>

                        <div className="modal-buttons">
                            <button className="btn-done" onClick={handleEditAssessment}>
                                Update
                            </button>
                            <button className="btn-cancel" onClick={closeEditModal}>
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}