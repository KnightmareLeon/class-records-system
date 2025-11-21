import { useEffect, useState, useMemo} from 'react'
import ClassRecord from '../../../components/classrecord/classRecordTable'
import {DynamicDataSheetGrid, textColumn, floatColumn, keyColumn } from 'react-datasheet-grid'

export default function ClassRecordsTab({academic_year, semester, section_code, subject_code}) {
  const [ data, setData ] = useState([]);
  const [ columns, setColumns] = useState([]);
  const [ asmts, setAsmts] = useState({})
  const readOnlyColumns = [
    "student_id", "first_name", "last_name", 
    "email", "percentage", "gwa"
  ]

  function normalizeScore(score, weight, max_score){
    return Number(score ? score / max_score * 100 * weight : 0)
  }

  function computeRow(row) {
    const asmtValues = Object.keys(asmts).map(
      key => normalizeScore(
        row[key],
        asmts[key].weight,
        asmts[key].max_score
    ));

    const percentage = asmtValues.reduce((a, b) => a + b, 0);

    const gwa = 1 + (100 - percentage) / 25;

    return {
      ...row,
      percentage: Number(percentage.toFixed(2)),
      gwa: Number(gwa.toFixed(2)),
    };
  }

  const handleDataChange = (newData) => {
    setData(newData.map(row => computeRow(row)));
  };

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
                ...keyColumn(col.key, readOnlyColumns.includes(col.key)
                    ? textColumn
                    : floatColumn), 
                title: col.title,
                disabled: readOnlyColumns.includes(col.key)
            }));

            setAsmts(data.assessments)

            const computedRows = data.class_records.map(row =>
              computeRow(row)
            );

            setColumns(mappedColumns);
            setData(computedRows);
        });
    }, []);

    return <DynamicDataSheetGrid
      value={data}
      onChange={handleDataChange}
      columns={columns}
      lockRows={true}
      disableExpandSelection={true}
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