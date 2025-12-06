import { useEffect, useState} from 'react'
import {DynamicDataSheetGrid, textColumn, floatColumn, keyColumn } from 'react-datasheet-grid'
import { useAuth } from "../../../context/AuthContext";

import ConfirmationDialog from "../../../components/utils/ConfirmationDialog";
import StatusDialog from "../../../components/utils/StatusDialog";
import PrintContent from "../../../components/utils/PrintContent";

import WarningIcon from "../../../assets/exclamation-circle.svg";
import CheckIcon from "../../../assets/check-circle.svg";
import SaveIcon from "../../../assets/floppy-fill.svg";
import RefreshIcon from "../../../assets/arrow-clockwise.svg";
import PrintIcon from "../../../assets/printer.svg";

import './ClassRecordsTab.css'

export default function ClassRecordsTab({academic_year, semester, section_code, subject_code, subject_name}) {

  const { user } = useAuth();

  const statusStates = {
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
  };

  const actionStates = {
    save:{
      text: "Please confirm that you want to save the data.",
      title: "Confirm Save"
    },
    refresh:{
      text: "Please confirm that you want to refresh the table back to its last saved state.",
      title: "Confirm Refresh"
    }
  };

  /* DATA STATES */
  const [ data, setData ] = useState([]);
  const [ lastSavedData, setLastSavedData] = useState([]);
  const [ columns, setColumns ] = useState([]);
  const [ asmts, setAsmts ] = useState({});
  const [ status, setStatus] = useState(statusStates.saved)

  /* DIALOG STATES */
  const [ openConfirmDialog, setOpenConfirmDialog ] = useState(false);
  const [ openSaveStatusDialog, setOpenSaveStatusDialog ] = useState(false);
  const [ saveStatusText, setSaveStatusText ] = useState("")
  const [ action, setAction ] = useState(actionStates.save);

  /* CASE WHERE THERE ARE NO STUDENTS AND ASSESSMENTS YET */
  const [ noStudents, setNoStudents ] = useState(false);
  const [ noAssessments, setNoAssessments] = useState(false);
  const readOnlyColumns = [
    "student_id", "first_name", "last_name", 
    "email", "percentage", "gwa"
  ];

  function computeRow(row, asmts_obj) {
    const asmtValues = Object.keys(asmts_obj).map(
      key => 
        Number(
          row[key] ?
          row[key] / asmts_obj[key].max_score * 100 * asmts_obj[key].weight :
          0
      ));
    console.log(asmtValues)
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
      percentage: percentage.toFixed(2),
      gwa: gwa.toFixed(2),
    };
  }

  const handleDataChange = (newData) => {
    setData(newData.map(row => computeRow(row, asmts)));
    setStatus(statusStates.unsaved)
  };

  const handlePrint = () => {
    window.print();
  };

  const handleConfirm = async (e) => {
    e.preventDefault();
    if(JSON.stringify(action) === JSON.stringify(actionStates.save)){
      fetch("/api/class_record", {
        method: 'PUT',
        headers: {'Content-Type': "application/json"},
        body: JSON.stringify({
          academic_year,
          semester,
          section_code,
          subject_code,
          data
        })
      })
      .then(async (response) => {
          const resp_data = await response.json();
          setSaveStatusText(resp_data.message);
          setOpenSaveStatusDialog(true);
          setLastSavedData(data);
          setStatus(statusStates.saved);
      })
    } 
    else if (JSON.stringify(action) === JSON.stringify(actionStates.refresh)){
      setData(lastSavedData);
      setStatus(statusStates.saved);
    }

    setOpenConfirmDialog(false);
  }

  useEffect(() => {
    const params = new URLSearchParams({
        academic_year,
        semester,
        section_code,
        subject_code
    })
    fetch(`/api/class_record?${params.toString()}`)
      .then(response => response.json())
      .then(
        data => {
            if(data.assessments === null) setNoAssessments(true);
            if(data.class_records === null) setNoStudents(true);
            const mappedColumns = data.columns.map(col => ({ 
                ...keyColumn(col.key, readOnlyColumns.includes(col.key)
                    ? textColumn
                    : floatColumn), 
                title: col.title,
                disabled: readOnlyColumns.includes(col.key)
            }));

            setAsmts(data.assessments)
            const computedRows = data.class_records.map(row =>
              computeRow(row, data.assessments)
            );
            setColumns(mappedColumns);
            setData(computedRows);
            setLastSavedData(computedRows);
        });
    }, []);

    return (
      <div className='margin-20'>
        <div className='cls-rcd-content-header'>
          <div className={`cls-rcd-status-message ${status.class}`}>
            <img src={status.icon} alt={status.class}></img>
            <span className={status.class}>{status.text}</span>
          </div>
          <div className='cls-rcd-tab-buttons'>
            <button
              className='button action-button primary-red-background'
              onClick={handlePrint}
              disabled={noStudents || noAssessments}>
              <img src={PrintIcon} className="white-icon"></img>
              Print
            </button>
            <button
              className='button action-button primary-red-background'
              onClick={() => {
                setAction(actionStates.refresh);
                setOpenConfirmDialog(true);
              }}
            >
              <img src={RefreshIcon}></img>
              Refresh
            </button>
            <button 
              className='button action-button primary-red-background'
              onClick={() => {
                setAction(actionStates.save);
                setOpenConfirmDialog(true);
              }}
            >
              <img src={SaveIcon}></img>
              Save
            </button>
          </div>
        </div>
        {!noAssessments && !noStudents && (<DynamicDataSheetGrid
          value={data}
          onChange={handleDataChange}
          columns={columns}
          lockRows={true}
          disableExpandSelection={true}
        />)}
        <ConfirmationDialog
          isOpen={openConfirmDialog}
          onClose={() => setOpenConfirmDialog(false)}
          text={action.text}
          title={action.title}
          onConfirm={handleConfirm}
        >
        </ConfirmationDialog>
        <StatusDialog
          isOpen={openSaveStatusDialog}
          onClose={() => setOpenSaveStatusDialog(false)}
          text={saveStatusText}
          title="Save Status"
        >
        </StatusDialog>
        <PrintContent
          academic_year={academic_year}
          semester={semester}
          section_code={section_code}
          subject_code={subject_code}
          subject_name={subject_name}
          data={data}
          facultyName={user?.name || ''}
        >
        </PrintContent>
      </div>
    )
}