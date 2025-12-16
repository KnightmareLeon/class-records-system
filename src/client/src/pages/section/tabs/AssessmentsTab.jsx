import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { NumericFormat } from "react-number-format";

import './AssessmentsTab.css';

import TrashIcon from "../../../assets/TrashIcon.svg";
import EditIcon from "../../../assets/EditIcon.svg";
import CheckIcon from "../../../assets/checkbox.svg";
import XIcon from "../../../assets/x-symbol.svg";
import PlusIcon from "../../../assets/plus.svg";
import BarChart from "../../../assets/barchart.svg";

export default function AssessmentsTab({ academic_year, semester, section_code, subject_code }) {
    // DATA STATES
    const [assessments, setAssessments] = useState([]);
    const [learningOutcomes, setLearningOutcomes] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    // CRUD MODAL STATES
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [assessmentToDelete, setAssessmentToDelete] = useState(null);
    const [modalMode, setModalMode] = useState(null);
    const [assessmentToEdit, setAssessmentToEdit] = useState(null);

    // SUCCESS CONFIRMATION MODAL STATE
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [successTitle, setSuccessTitle] = useState('Success');
    const [showWeightLimitModal, setShowWeightLimitModal] = useState(false);

    // ERROR STATES
    const [showDuplicateError, setShowDuplicateError] = useState(false);
    const [showOutcomeError, setShowOutcomeError] = useState(false);
    const [showMissingFieldError, setShowMissingFieldError] = useState(false);
    const [showBenchmarkError, setShowBenchmarkError] = useState(false);
    const [showWeightError, setShowWeightError] = useState(false);
    const [showWeightExceedsError, setShowWeightExceedsError] = useState(false);

    // ROUTING
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: '',
        date_held: '',
        max_score: '',
        benchmark: '0.01',
        type: '',
        weight: '0.01',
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

    // HELPER FUNCTION TO SHOW SUCCESS MESSAGE
    const showSuccess = (title, message) => {
        setSuccessTitle(title);
        setSuccessMessage(message);
        setShowSuccessModal(true);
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

            const response = await fetch(`http://127.0.0.1:5000/api/section/assessments?${params}`);
            const data = await response.json();

            setAssessments(data.assessments);
            setLearningOutcomes(data.learning_outcomes);
        } catch (error) {
            console.error('Error fetching assessments:', error);
        }
    };

    // ADD/EDIT MODAL
    const openModal = (mode, assessment = null) => {
        // CHECK WEIGHT LIMIT BEFORE ADDING NEW ASSESSMENT
        if (mode === 'add') {
            const currentTotalWeight = calculateTotalWeight();
            if (currentTotalWeight >= 1) {
                setShowWeightLimitModal(true);
                return;
            }
        }

        setModalMode(mode);

        if (mode === 'add') {
            setFormData({
                title: '',
                date_held: new Date().toISOString().split('T')[0],
                max_score: '',
                benchmark: '0.01',
                type: '',
                weight: '0.01',
                description: '',
                selectedOutcomes: []
            });
        } else if (mode === 'edit') {
            setAssessmentToEdit(assessment);
            setFormData({
                title: assessment.title,
                date_held: assessment.date_taken,
                max_score: assessment.max_score,
                benchmark: assessment.benchmark,
                type: assessment.type,
                weight: assessment.weight,
                description: assessment.description,
                selectedOutcomes: assessment.linked_outcomes || []
            });
        }
    };

    const closeModal = () => {
        setModalMode(null);
        setAssessmentToEdit(null);
        setShowDuplicateError(false);
        setShowOutcomeError(false);
        setShowMissingFieldError(false);
        setShowBenchmarkError(false);
        setShowWeightError(false);
        setShowWeightExceedsError(false);
        setFormData({
            title: '',
            date_held: '',
            max_score: '',
            benchmark: '0.01',
            type: '',
            weight: '0.01',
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

        if (name === 'weight' && (showWeightError || showWeightExceedsError)) {
            setShowWeightError(false);
            setShowWeightExceedsError(false);
        }

        if (showMissingFieldError || showOutcomeError) {
            setShowMissingFieldError(false);
            setShowOutcomeError(false);
        }
    };

    const handleOutcomeChange = (outcomeCode) => {
        setFormData(prev => ({
            ...prev,
            selectedOutcomes:
                prev.selectedOutcomes.includes(outcomeCode)
                    ? []
                    : [outcomeCode]
        }));

        if (showOutcomeError || showMissingFieldError) {
            setShowOutcomeError(false);
            setShowMissingFieldError(false);
        }
    };

    const calculateTotalWeight = (excludeAssessment = null) => {
        return assessments
            .filter(a => {
                if (excludeAssessment) {
                    return a.title !== excludeAssessment.title;
                }
                return true;
            })
            .reduce((sum, a) => sum + a.weight, 0);
    };

    const handleSubmit = async () => {
        if (!formData.title || !formData.date_held || !formData.max_score || !formData.benchmark || !formData.type || !formData.weight || !formData.description) {
            setShowMissingFieldError(true);
            return;
        }

        if (!formData.selectedOutcomes || formData.selectedOutcomes.length === 0) {
            setShowOutcomeError(true);
            return;
        }

        if (parseFloat(formData.benchmark) > 1) {
            setShowBenchmarkError(true);
            return;
        }

        const currentTotalWeight = calculateTotalWeight(modalMode === 'edit' ? assessmentToEdit : null);
        const newTotalWeight = currentTotalWeight + parseFloat(formData.weight);

        if (newTotalWeight > 1) {
            setShowWeightExceedsError(true);
            return;
        }

        if (parseFloat(formData.weight) > 1) {
            setShowWeightError(true);
            return;
        }

        if (modalMode === 'edit') {
            const originalData = {
                title: assessmentToEdit.title,
                date_held: assessmentToEdit.date_taken,
                max_score: assessmentToEdit.max_score,
                benchmark: assessmentToEdit.benchmark,
                type: assessmentToEdit.type,
                weight: assessmentToEdit.weight,
                description: assessmentToEdit.description,
                selectedOutcomes: assessmentToEdit.linked_outcomes || []
            };

            const hasChanges =
                formData.title !== originalData.title ||
                formData.date_held !== originalData.date_held ||
                parseInt(formData.max_score) !== originalData.max_score ||
                parseFloat(formData.benchmark) !== originalData.benchmark ||
                formData.type !== originalData.type ||
                parseFloat(formData.weight) !== originalData.weight ||
                formData.description !== originalData.description ||
                JSON.stringify(formData.selectedOutcomes.sort()) !== JSON.stringify(originalData.selectedOutcomes.sort());

            if (!hasChanges) {
                closeModal();
                return;
            }
        }

        const isDuplicate = assessments.some(assessment => {
            if (modalMode === 'edit') {
                return assessment.title.toLowerCase() === formData.title.toLowerCase().trim() &&
                    assessment.title.toLowerCase() !== assessmentToEdit.title.toLowerCase();
            }
            return assessment.title.toLowerCase() === formData.title.toLowerCase().trim();
        });

        if (isDuplicate) {
            setShowDuplicateError(true);
            return;
        }

        try {
            const semesterNumber = getSemesterNumber(semester);
            const url = modalMode === 'add'
                ? 'http://127.0.0.1:5000/api/section/assessments/add'
                : 'http://127.0.0.1:5000/api/section/assessments/edit';

            const body = {
                title: formData.title,
                date_held: formData.date_held,
                description: formData.description,
                max_score: parseInt(formData.max_score),
                benchmark: parseFloat(formData.benchmark),
                type: formData.type,
                weight: parseFloat(formData.weight),
                section_code: section_code,
                academic_year: academic_year,
                semester: semesterNumber,
                subject_code: subject_code,
                selectedOutcomes: formData.selectedOutcomes
            };

            if (modalMode === 'edit') {
                body.old_title = assessmentToEdit.title;
            }

            const response = await fetch(url, {
                method: modalMode === 'add' ? 'POST' : 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(body)
            });

            const data = await response.json();

            if (response.ok) {
                closeModal();
                fetchAssessments();
                showSuccess(
                    modalMode === 'add' ? 'Assessment Added' : 'Assessment Updated',
                    `Assessment ${modalMode === 'add' ? 'added' : 'updated'} successfully`
                );
            } else {
                alert(`Error: ${data.message}`);
            }
        } catch (error) {
            console.error(`Error ${modalMode === 'add' ? 'adding' : 'editing'} assessment:`, error);
            alert(`Failed to ${modalMode === 'add' ? 'add' : 'edit'} assessment`);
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

            const response = await fetch('http://127.0.0.1:5000/api/section/assessments/delete', {
                method: 'DELETE',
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
                showSuccess('Assessment Deleted', 'Assessment deleted successfully');
            } else {
                alert(`Error: ${data.message}`);
            }
        } catch (error) {
            console.error('Error deleting assessment:', error);
            alert('Failed to delete assessment');
        }
    };

    const filteredAssessments = assessments.filter(a => {
        const searchLower = searchTerm.toLowerCase();

        return (
            a.title.toLowerCase().includes(searchLower) ||
            a.type.toLowerCase().includes(searchLower) ||
            a.description.toLowerCase().includes(searchLower) ||
            `${a.weight * 100}%`.toLowerCase().includes(searchLower) ||
            a.max_score.toString().includes(searchLower) ||
            `${a.benchmark * 100}%`.toLowerCase().includes(searchLower) ||
            new Date(a.date_taken).toLocaleDateString().toLowerCase().includes(searchLower)
        );
    });

    return (
        <div className="assessment-container margin-20">

            {/* HEADER WITH BUTTONS AND SEARCH */}
            <div className="header-controls">
                <div className="button-container">
                    <button className="btn-add-assessment" onClick={() => openModal('add')}>
                        <img src={PlusIcon} alt="add" />
                        Add Assessment
                    </button>
                    <button
                        className="btn-visualize-asmt"
                        onClick={() => navigate(`/section/${academic_year}/${semester}/${section_code}/${subject_code}/visualize_asmt`)}
                    >
                        <img src={BarChart} alt="visualize" />
                        Visualize
                    </button>
                </div>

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
            </div>

            {/* ASSESSMENT TABLE */}
            <div className="table-wrapper">
                <table className="assessment-table">
                    <thead>
                        <tr className="table-header">
                            <th>TITLE</th>
                            <th>ASSESSMENT TYPE</th>
                            <th>DESCRIPTION</th>
                            <th>WEIGHT</th>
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
                                    className="table-row-white"
                                >
                                    <td>{assessment.title}</td>
                                    <td>{assessment.type}</td>
                                    <td>{assessment.description}</td>
                                    <td>{assessment.weight * 100}%</td>
                                    <td>{assessment.max_score}</td>
                                    <td>{assessment.benchmark * 100}%</td>
                                    <td>{new Date(assessment.date_taken).toLocaleDateString()}</td>
                                    {learningOutcomes.map(lo => (
                                        <td key={lo.code} className="checkbox-cell">
                                            {(assessment.linked_outcomes || []).includes(lo.code) && (
                                                <img src={CheckIcon} alt="Checked" className="check-icon" />
                                            )}
                                        </td>
                                    ))}
                                    <td>
                                        <div className="actions-cell">
                                            <button className="action-btn edit-btn" onClick={() => openModal('edit', assessment)}>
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

            {/* SUCCESS MODAL */}
            {showSuccessModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <button className="modal-close" onClick={() => setShowSuccessModal(false)}>
                            <img src={XIcon} alt="close" />
                        </button>
                        <h2>{successTitle}</h2>
                        <p>{successMessage}</p>
                        <div className="modal-buttons">
                            <button className="btn-done" onClick={() => setShowSuccessModal(false)}>
                                Confirm
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* DELETE ASSESSMENT MODAL */}
            {showDeleteModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <button className="modal-close" onClick={closeDeleteModal}>
                            <img src={XIcon} alt="close" />
                        </button>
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

            {/* WEIGHT LIMIT MODAL */}
            {showWeightLimitModal && (
                <div className="modal-overlay">
                    <div className="modal-content weight-limit-modal">
                        <button className="modal-close" onClick={() => setShowWeightLimitModal(false)}>
                            <img src={XIcon} alt="close" />
                        </button>
                        <h2>Cannot Add Assessment</h2>
                        <span>
                            Total assessment weight is already 100%. Please modify or delete an assessment.
                        </span>
                        <div className="modal-buttons">
                            <button className="action-button primary-red-background" onClick={() => setShowWeightLimitModal(false)}>
                                Confirm
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ADD/EDIT MODAL */}
            {modalMode && (
                <div className="modal-overlay">
                    <div className="modal-content modal-add">
                        <button className="modal-close" onClick={closeModal}>
                            <img src={XIcon} alt="close" />
                        </button>
                        <h2>{modalMode === 'add' ? 'Add an assessment' : 'Edit assessment'}</h2>

                        <div className="form-section">
                            <h3>
                                Assessment details
                                {showMissingFieldError && (
                                    <span className="error-message-inline"> Please fill in all the required fields</span>
                                )}
                                {showWeightExceedsError && (
                                    <span className="error-message-inline">
                                        Total weight would exceed 100%. Current total: {(calculateTotalWeight(modalMode === 'edit' ? assessmentToEdit : null) * 100).toFixed(2)}%
                                    </span>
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
                                    />
                                </div>
                                <div className="form-group">
                                    <label>
                                        Benchmark
                                        {showBenchmarkError && (
                                            <span className="error-message-inline">Should not exceed 100.</span>
                                        )}
                                    </label>
                                    <NumericFormat
                                        name="benchmark"
                                        value={formData.benchmark * 100}
                                        onValueChange={(values) => {
                                            const enteredPercent = values.floatValue ?? "";
                                            const decimalValue = enteredPercent === "" ? "" : enteredPercent / 100;

                                            handleFormChange({
                                                target: {
                                                    name: "benchmark",
                                                    value: decimalValue,
                                                },
                                            });
                                        }}
                                        className={showBenchmarkError ? "input-error" : ""}
                                        allowNegative={false}
                                        decimalScale={2}
                                        suffix="%"
                                        customInput="input"
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Type</label>
                                    <select
                                        name="type"
                                        value={formData.type}
                                        onChange={handleFormChange}
                                        className="type-select"
                                    >
                                        <option value="">Select type...</option>
                                        <option value="Exam">Exam</option>
                                        <option value="Long Quiz">Long Quiz</option>
                                        <option value="Short Quiz">Short Quiz</option>
                                        <option value="Assignment">Assignment</option>
                                        <option value="Project">Project</option>
                                        <option value="Presentation">Presentation</option>
                                        <option value="Others">Others</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>
                                        Weight
                                        {showWeightError && (
                                            <span className="error-message-inline">Should not exceed 100.</span>
                                        )}
                                    </label>
                                    <NumericFormat
                                        name="weight"
                                        value={formData.weight * 100}
                                        onValueChange={(values) => {
                                            const enteredPercent = values.floatValue ?? "";
                                            const decimalValue = enteredPercent === "" ? "" : enteredPercent / 100;

                                            handleFormChange({
                                                target: {
                                                    name: "weight",
                                                    value: decimalValue,
                                                },
                                            });
                                        }}
                                        className={showWeightError ? "input-error" : ""}
                                        allowNegative={false}
                                        decimalScale={2}
                                        suffix="%"
                                        customInput="input"
                                    />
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
                                />
                            </div>
                        </div>

                        <div className="form-section">
                            <h3>
                                Learning outcomes
                                {showOutcomeError && (
                                    <span className="error-message-inline"> Please select a learning outcome</span>
                                )}
                            </h3>
                            {learningOutcomes.map(lo => (
                                <div key={lo.code} className="outcome-item">
                                    <label className="outcome-label">
                                        <strong>LO{lo.code}:</strong> {lo.description}
                                    </label>
                                    <input
                                        type="radio"
                                        name="selectedOutcome"
                                        checked={formData.selectedOutcomes[0] === lo.code}
                                        onChange={() => handleOutcomeChange(lo.code)}
                                        className="outcome-radio"
                                    />
                                </div>
                            ))}
                        </div>

                        <div className="modal-buttons">
                            <button className="btn-done" onClick={handleSubmit}>
                                {modalMode === 'add' ? 'Done' : 'Update'}
                            </button>
                            <button className="btn-cancel" onClick={closeModal}>
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}