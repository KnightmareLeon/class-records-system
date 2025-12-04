import React, { useState, useEffect } from "react";
import StudentSearchBar from "../../../components/student/studentSearchBar";
import StudentsTable from "../../../components/student/studentTable";
import { AddStudentButton } from "../../../components/student/studentButtons";
import { ImportCsv } from "../../../components/student/studentButtons";
import EnrollStudentModal from "../../../components/student/enrollStudentModal";
import ImportModal from "../../../components/student/importModal";
import './StudentsTab.css'

export default function StudentsTab({academic_year, semester, section_code, subject_code}) {

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isImportCsvOpen, setIsImportCsvOpen] = useState(false);
    const [students, setStudents] = useState([]);

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`/api/students?sec_code=${section_code}&sub_code=${subject_code}&a_year=${academic_year}&sem=${semester}`)
        .then(res => res.json())
        .then(data => {
            setStudents(data.students);
            setLoading(false);
        })
        .catch(err => {
            console.error("Error fetching students:", err);
            setLoading(false);
        });
    }, [section_code, subject_code, academic_year, semester]);

    return (
        <div className="student-tab margin-20">
            <div className="search-container">
                <span className="search-label">Search:</span>
            <StudentSearchBar />
            </div>
            <div className="student-table">
                <StudentsTable
                    students={students}
                    sec_code={section_code}
                    sub_code={subject_code}
                    a_year={academic_year}
                    sem={semester}
                    setStudents={setStudents}
                />
            </div>
            <div className="button-row">
                <ImportCsv onClick={() => setIsImportCsvOpen(true)} />
                <AddStudentButton onClick={() => setIsAddModalOpen(true)}/>
            </div>

            
            {isAddModalOpen && (
            <EnrollStudentModal
                onClose={() => setIsAddModalOpen(false)}
                onSave={(newStudent) => {
                setStudents(prev => [...prev, newStudent]);
                }}
                sec_code={section_code}
                sub_code={subject_code}
                a_year={academic_year}
                sem={semester}
            />
            )}

            { isImportCsvOpen && (
                <ImportModal 
                    onClose={() => setIsImportCsvOpen(false)}
                    onSave={(data) => {
                    setStudents(prev => [...prev, ...data.viable_data]);
                    }}
                    sec_code={section_code}
                    sub_code={subject_code}
                    a_year={academic_year}
                    sem={semester}
                />
            )}

        </div>

    );
}


    //return <h1>Students Tab for {subject_code} {section_code}, A.Y. {academic_year} {semester}</h1>
    //return ();