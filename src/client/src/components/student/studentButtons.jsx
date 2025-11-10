import React from 'react';
import './studentButtons.css';

export function AddStudentButton({ onClick }) {
  return <button className='add-student-button' onClick={onClick}>Add Student</button>
}

export function ImportCsv({ onClick }) {
  return <button className='import-button' onClick={onClick}>Import CSV</button>
}