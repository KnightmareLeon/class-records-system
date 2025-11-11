import ClassRecord from '../../../components/classrecord/classRecordTable'

export default function ClassRecordsTab({academic_year, semester, section_code, subject_code}) {
    return <>
        <h1>Class Records Tab for {subject_code} {section_code}, A.Y. {academic_year} {semester}</h1> 
        <ClassRecord 
            section={section_code}
            subject={subject_code}
            year={academic_year}
            semester={semester}
        />
    </>
}