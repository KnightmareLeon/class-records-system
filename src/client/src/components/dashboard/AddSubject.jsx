import React from 'react';
import { useNavigate} from 'react-router-dom';
import './AddSubject.css';
import Union from '../../assets/Union.svg';

function AddSubject({ variant = 'card' }) {
  const isCard = variant === 'card';
  const className = isCard ? 'add-subject-card' : 'add-subject-row';

  const navigate = useNavigate();

  const handleClick = () => {
    navigate('/section/add/new-ay/new-sem/new-sec-code/new-sub-code');
  }
  
  if (isCard) {
    return (
      <div className={className} onClick={handleClick}>
        <img src={Union} alt="Add" className="add-icon" />
      </div>
    );
  }

  return (
    <div className={className} onClick={handleClick}>
      <div className="add-row-icon-wrapper">
        <img src={Union} alt="Add" className="add-row-icon" />
      </div>
    </div>
  );
}

export default AddSubject;