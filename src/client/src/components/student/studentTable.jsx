import React, { useState, useEffect } from "react";
import './studentTable.css';
import DelIcon from '../../assets/delIcon.svg'
import EditIcon from '../../assets/ediIcon.svg'

const StudentsTable = ({ students }) => {  

  return (
    <table className="students-table">
      <thead>
        <tr>
          <th>STUDENT ID</th>
          <th>NAME</th>
          <th>PROGRAM</th>
          <th>YEAR LEVEL</th>
          <th>EMAIL</th>
          <th>ACTIONS</th>
        </tr>
      </thead>

      <tbody>
        {students && students.length > 0 ? (
          students.map((student, index) => (
            <tr key={student.student_id}>
              <td>{student.student_id}</td>
              <td>{student.first_name} {student.last_name}</td>
              <td>{student.program_code}</td>
              <td>{student.year_level}</td>
              <td>{student.email}</td>
              <td>
                <button><img src={EditIcon} alt="Edit" /></button>
                <button><img src={DelIcon} alt="Delete" /></button>
              </td>
            </tr>
          ))
        ) : (
          
          <tr>
            <td colSpan="6" style={{ textAlign: "center" }}>
              No students yet
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
};

export default StudentsTable;
