import React, { useState } from "react";
import StudentSearchBar from "../../../components/student/studentSearchBar";
import StudentsTable from "../../../components/student/studentTable";
import { AddStudentButton } from "../../../components/student/studentButtons";
import { ImportCsv } from "../../../components/student/studentButtons";
import EnrollStudentModal from "../../../components/student/enrollStudentModal";
import './StudentsTab.css'

export default function StudentsTab({academic_year, semester, section_code, subject_code}) {

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [students, setStudents] = useState([]);

    return (
        <div className="student-tab">
            <div className="search-container">
                <span className="search-label">Search:</span>
            <StudentSearchBar />
            </div>
            <div className="student-table">
                <StudentsTable students={students} />
            </div>
            <div className="button-row">
                <ImportCsv />
                <AddStudentButton onClick={() => setIsAddModalOpen(true)}/>
            </div>

            
            {isAddModalOpen && (
            <EnrollStudentModal
                onClose={() => setIsAddModalOpen(false)}
                onSave={(newStudent) => {
                setStudents(prev => [...prev, newStudent]); // add to student list
                }}
            />
            )}

        </div>

    );
}


    //return <h1>Students Tab for {subject_code} {section_code}, A.Y. {academic_year} {semester}</h1>
    //return ();