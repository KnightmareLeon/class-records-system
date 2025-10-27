import React from 'react';
import './AddSubject.css';
import Union from '../../assets/Union.svg';

function AddSubject({ onAddClick, variant = 'card' }) {
  const isCard = variant === 'card';
  const className = isCard ? 'add-subject-card' : 'add-subject-row';
  
  if (isCard) {
    return (
      <div className={className} onClick={onAddClick}>
        <img src={Union} alt="Add" className="add-icon" />
      </div>
    );
  }

  return (
    <div className={className} onClick={onAddClick}>
      <div className="add-row-icon-wrapper">
        <img src={Union} alt="Add" className="add-row-icon" />
      </div>
    </div>
  );
}

export default AddSubject;