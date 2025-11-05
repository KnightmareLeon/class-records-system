import { useState } from 'react';
import './AssessmentModal.css';

function AssessmentForm() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('');
  const [maxScore, setMaxScore] = useState('');
  const [selectedOutcomes, setSelectedOutcomes] = useState({
    lo1: false,
    lo2: false,
    lo3: false,
    lo4: false,
    lo5: false,
  });

  const learningOutcomes = [
    { id: 'lo1', label: 'LO1', text: 'Lorem ipsum dolor sit amet' },
    { id: 'lo2', label: 'LO2', text: 'Lorem ipsum dolor sit amet' },
    { id: 'lo3', label: 'LO3', text: 'Lorem ipsum dolor sit amet' },
    { id: 'lo4', label: 'LO4', text: 'Lorem ipsum dolor sit amet' },
    { id: 'lo5', label: 'LO5', text: 'Lorem ipsum dolor sit amet' },
  ];

  const toggleOutcome = (id) => {
    setSelectedOutcomes(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleDone = () => {
    console.log('Assessment saved:', {
      title,
      description,
      type,
      maxScore,
      selectedOutcomes
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        {/* Header */}
        <div className="modal-header">
          <h1 className="modal-title">Add an assessment</h1>
          <button className="modal-close">
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="modal-content">
          {/* Assessment Details Section */}
          <div className="section">
            <h2 className="section-title">Assessment details</h2>
            
            <div className="form-group-vertical">
              {/* Title */}
              <div className="form-field">
                <label className="form-label">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="form-input"
                  placeholder=""
                />
              </div>

              {/* Description */}
              <div className="form-field">
                <label className="form-label">Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="form-input"
                  placeholder=""
                />
              </div>

              {/* Type and Max Score */}
              <div className="form-group-horizontal">
                <div className="form-field">
                  <label className="form-label">Type</label>
                  <input
                    type="text"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="form-input"
                    placeholder=""
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Max score</label>
                  <input
                    type="text"
                    value={maxScore}
                    onChange={(e) => setMaxScore(e.target.value)}
                    className="form-input"
                    placeholder=""
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Learning Outcomes Section */}
          <div className="section">
            <h2 className="section-title">Learning outcomes</h2>
            <div className="outcomes-list">
              {learningOutcomes.map((outcome) => (
                <div key={outcome.id} className="outcome-item">
                  <input
                    type="checkbox"
                    id={outcome.id}
                    checked={selectedOutcomes[outcome.id]}
                    onChange={() => toggleOutcome(outcome.id)}
                    className="outcome-checkbox"
                  />
                  <label htmlFor={outcome.id} className="outcome-label">
                    <span className="outcome-label-bold">{outcome.label}:</span>
                    <span className="outcome-text">{outcome.text}</span>
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button className="btn btn-done" onClick={handleDone}>
            Done
          </button>
          <button className="btn btn-cancel">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default AssessmentForm