import { useEffect, useState, useMemo} from 'react'
import {DynamicDataSheetGrid, textColumn, floatColumn, keyColumn } from 'react-datasheet-grid'

import WarningIcon from "../../../assets/exclamation-circle.svg";
import CheckIcon from "../../../assets/check-circle.svg";
import SaveIcon from "../../../assets/floppy-fill.svg";
import RefreshIcon from "../../../assets/arrow-clockwise.svg";

import './ClassRecordsTab.css'

export default function ClassRecordsTab({academic_year, semester, section_code, subject_code}) {
  const statusState = {
    saved: {
      text: "Data is up to date.",
      icon: CheckIcon,
      class: "saved"
    },
    unsaved: {
      text: "There are unsaved changes.",
      icon: WarningIcon,
      class: "unsaved"
    }
  }

  const [ data, setData ] = useState([]);
  const [ columns, setColumns ] = useState([]);
  const [ asmts, setAsmts ] = useState({});
  const [ saved, setSaved ] = useState(true);
  const [ status, setStatus] = useState(statusState.saved)

  const readOnlyColumns = [
    "student_id", "first_name", "last_name", 
    "email", "percentage", "gwa"
  ];

  function computeRow(row) {
    const asmtValues = Object.keys(asmts).map(
      key => 
        Number(
          row[key] ?
          row[key] / asmts[key].max_score * 100 * asmts[key].weight :
          0
      ));

    const percentage = asmtValues.reduce((a, b) => a + b, 0);

    let gwa = 5;
    if(percentage >= 98) gwa = 1.0;
    else if(percentage >= 92) gwa = 1.25;
    else if(percentage >= 86) gwa = 1.5;
    else if(percentage >= 80) gwa = 1.75;
    else if(percentage >= 74) gwa = 2.0;
    else if(percentage >= 68) gwa = 2.25;
    else if(percentage >= 62) gwa = 2.5;
    else if(percentage >= 56) gwa = 2.75;
    else if(percentage >= 50) gwa = 3.0;

    return {
      ...row,
      percentage: Number(percentage.toFixed(2)),
      gwa: Number(gwa.toFixed(20)),
    };
  }

  const handleDataChange = (newData) => {
    setData(newData.map(row => computeRow(row)));
    setSaved(false);
    setStatus(statusState.unsaved)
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

    return (
      <div className='margin-20'>
        <div className='cls-rcd-content-header'>
          <div className={`cls-rcd-status-message ${status.class}`}>
            <img src={status.icon}></img>
            <span className={status.class}>{status.text}</span>
          </div>
          <div className='cls-rcd-tab-buttons'>
            <button className='button'>
              <img src={RefreshIcon}></img>
              Refresh
            </button>
            <button className='button'>
              <img src={SaveIcon}></img>
              Save
            </button>
          </div>
        </div>
        <DynamicDataSheetGrid
          value={data}
          onChange={handleDataChange}
          columns={columns}
          lockRows={true}
          disableExpandSelection={true}
        />
      </div>
    )
}