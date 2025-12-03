import React, { useState, useEffect } from "react";
import './studentTable.css';
import DelIcon from '../../assets/delIcon.svg'
import EditIcon from '../../assets/ediIcon.svg'
import UnenrollStudentModal from "./unenrollStudentModal";
import EditStudentModal from "./editStudentModal";

const StudentsTable = ({ students, setStudents, sec_code, sub_code, a_year, sem }) => {  
  const [isDelModalOpen, setIsDelModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [originalId, setOriginalId] = useState(null)

  const handleDeleteClick = (student) => {
    setSelectedStudent(student);
    setIsDelModalOpen(true);
  };

  const handleEditClick = (student) => {
    setSelectedStudent(student);
    setIsEditModalOpen(true);
    setOriginalId(student.student_id);
  };

  const handleEdit = async (updatedStudent) => {
    try {
      const res = await fetch("/api/edit/student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...updatedStudent, originalId: selectedStudent.student_id }),
      });

      const data = await res.json();

      if (data.success) {
        setStudents(prev =>
          prev.map(s =>
            s.student_id === selectedStudent.student_id ? updatedStudent : s
          )
        );
      }

      return data;
    } catch (err) {
      console.error("Error editing student:", err);
      return { success: false, error: "Unexpected error occurred." };
    }
  };


  return (
    <>
      <div className="table-container">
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
                    <button onClick={() => handleEditClick(student)}><img src={EditIcon} alt="Edit" /></button>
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
      </div>

      {isDelModalOpen && selectedStudent && (
        <UnenrollStudentModal
          student={selectedStudent}
          sec_code={sec_code}
          sub_code={sub_code}
          a_year={a_year}
          sem={sem}
          onClose={() => setIsDelModalOpen(false)}
          onSuccess={() => {
            // remove the unenrolled student from local list
            setStudents(prev => prev.filter(s => s.student_id !== selectedStudent.student_id));
            setIsDelModalOpen(false);
          }}
        />
      )}

      {isEditModalOpen && (
        <EditStudentModal
          onClose={() => setIsEditModalOpen(false)}
          onSave={handleEdit}
          student={selectedStudent}
        />
      )} 
    </>
  );
};

export default StudentsTable;
