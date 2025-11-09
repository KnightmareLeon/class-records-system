import React, { useState, useEffect } from "react";
import './studentTable.css';
import DelIcon from '../../assets/delIcon.svg'
import EditIcon from '../../assets/ediIcon.svg'
import UnenrollStudentModal from "./unenrollStudentModal";

const StudentsTable = ({ students }) => {  
  const [isDelModalOpen, setIsDelModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const handleDeleteClick = (student) => {
    setSelectedStudent(student);
    setIsDelModalOpen(true);
  };

  const handleUnenroll = () => {
    console.log("Unenrolling student:", selectedStudent);
    // TODO: call API here to unenroll the student.
    setIsDelModalOpen(false);
  };

  return (
    <>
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
                  <button onClick={() => handleDeleteClick(student)}><img src={DelIcon} alt="Delete" /></button>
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

      {isDelModalOpen && (
        <UnenrollStudentModal
          onClose={() => setIsDelModalOpen(false)}
          onSave={handleUnenroll}
        />
      )} 
    </>
  );
};

export default StudentsTable;
