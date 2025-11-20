import { useEffect, useState, useMemo} from 'react'
import ClassRecord from '../../../components/classrecord/classRecordTable'
import {DynamicDataSheetGrid, textColumn, floatColumn, keyColumn } from 'react-datasheet-grid'

export default function ClassRecordsTab({academic_year, semester, section_code, subject_code}) {
  const [ data, setData ] = useState([]);
  const [ columns, setColumns] = useState([]);

  useEffect(() => {
    const params = new URLSearchParams({
        academic_year,
        semester,
        section_code,
        subject_code
    })
    fetch(`http://127.0.0.1:5000/api/class_record?${params.toString()}`)
      .then(response => response.json())
      .then(
        data => {
            const mappedColumns = data.columns.map(col => ({ 
                ...keyColumn(col.key, ["student_id", "first_name", "last_name", "email"]
                    .includes(col.key)
                    ? textColumn
                    : floatColumn), 
                title: col.title,
                disabled: ["student_id", "first_name", "last_name", "email"]
                    .includes(col.key)
            }));
            
            setData(data.students);
            setColumns(mappedColumns);
        });
    }, []);
    return <DynamicDataSheetGrid
      value={data}
      onChange={setData}
      columns={columns}
      addRowsComponent={false}
      autoAddRow={false}
    />
  // return <>
  //     <ClassRecord 
  //         section={section_code}
  //         subject={subject_code}
  //         year={academic_year}
  //         semester={semester}
  //     />
  // </>
}