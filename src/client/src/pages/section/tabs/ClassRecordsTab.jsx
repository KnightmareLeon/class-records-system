import ClassRecord from '../../../components/classrecord/classRecordTable'

export default function ClassRecordsTab({academic_year, semester, section_code, subject_code}) {
    return <>
        <ClassRecord 
            section={section_code}
            subject={subject_code}
            year={academic_year}
            semester={semester}
        />
    </>
}