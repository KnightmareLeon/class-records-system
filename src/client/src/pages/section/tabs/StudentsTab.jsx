import StudentSearchBar from "../../../components/student/studentSearchBar";
import StudentsTable from "../../../components/student/studentTable";
import { AddStudentButton } from "../../../components/student/studentButtons";
import { ImportCsv } from "../../../components/student/studentButtons";
import './StudentsTab.css'

export default function StudentsTab({academic_year, semester, section_code, subject_code}) {
    return (
        <div className="student-tab">
            <div className="search-container">
                <span className="search-label">Search:</span>
            <StudentSearchBar />
            </div>
            <div className="student-table">
                <StudentsTable />
            </div>
            <div className="button-row">
                <ImportCsv />
                <AddStudentButton />
            </div>
        </div>
    );
}


    //return <h1>Students Tab for {subject_code} {section_code}, A.Y. {academic_year} {semester}</h1>
    //return ();