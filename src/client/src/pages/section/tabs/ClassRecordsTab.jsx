import { useEffect, useState } from "react";
import { DynamicDataSheetGrid, textColumn, keyColumn} from "react-datasheet-grid";
import { useAuth } from "../../../context/AuthContext";

import ConfirmationDialog from "../../../components/utils/ConfirmationDialog";
import StatusDialog from "../../../components/utils/StatusDialog";
import PrintContent from "../../../components/utils/PrintContent";
import { maxFloatColumn } from "../../../components/utils/MaxFloatColumn";

import WarningIcon from "../../../assets/exclamation-circle.svg";
import CheckIcon from "../../../assets/check-circle.svg";
import SaveIcon from "../../../assets/floppy-fill.svg";
import RefreshIcon from "../../../assets/arrow-clockwise.svg";
import SendEmailIcon from "../../../assets/send-svgrepo-com-white.svg";
import PrintIcon from "../../../assets/printer.svg";
import SendEmailIconBlackVer from "../../../assets/send-svgrepo-com.svg";

import { generateGradeEmail } from "../../../utils/emailTemplate";

import AchievementTable from "../../../components/classrecord/achievementTable";

import "./ClassRecordsTab.css";

export default function ClassRecordsTab({
  academic_year,
  semester,
  section_code,
  subject_code,
  subject_name,
}) {
  const statusStates = {
    saved: {
      text: "Data is up to date.",
      icon: CheckIcon,
      class: "saved",
    },
    unsaved: {
      text: "There are unsaved changes.",
      icon: WarningIcon,
      class: "unsaved",
    },
  };

  const actionStates = {
    save: {
      text: "Please confirm that you want to save the data.",
      title: "Confirm Save",
    },
    refresh: {
      text: "Please confirm that you want to refresh the table back to its last saved state.",
      title: "Confirm Refresh",
    },
  };

  /* DATA STATES */
  const [data, setData] = useState([]);
  const [lastSavedData, setLastSavedData] = useState([]);
  const [columns, setColumns] = useState([]);
  const [asmts, setAsmts] = useState({});
  const [status, setStatus] = useState(statusStates.saved);
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  /* DIALOG STATES */
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [openSaveStatusDialog, setOpenSaveStatusDialog] = useState(false);
  const [saveStatusText, setSaveStatusText] = useState("");
  const [action, setAction] = useState(actionStates.save);
  const [openEmailConfirmDialog, setOpenEmailConfirmDialog] = useState(false);
  const [emailStudent, setEmailStudent] = useState(null);
  const [openBatchEmailConfirmDialog, setOpenBatchEmailConfirmDialog] =
    useState(false);

  const [openEmailStatusDialog, setOpenEmailStatusDialog] = useState(false);
  const [emailStatusText, setEmailStatusText] = useState("");

  /* CASE WHERE THERE ARE NO STUDENTS AND ASSESSMENTS YET */
  const [noStudents, setNoStudents] = useState(false);
  const [noAssessments, setNoAssessments] = useState(false);

  /* TABLE COLLAPSE STATES */
  const [showGrdTable, setShowGrdTable] = useState(true);
  const [showAchTable, setShowAchTable] = useState(true);

  const readOnlyColumns = [
    "student_id",
    "first_name",
    "last_name",
    "email",
    "percentage",
    "gwa",
  ];

  //For achievement table
  const [refreshKey, setRefreshKey] = useState(0);

  const { user } = useAuth();

  function computeRow(row, asmts_obj) {
    const asmtValues = Object.keys(asmts_obj).map((key) =>
      Number(
        row[key]
          ? (row[key] / asmts_obj[key].max_score) * 100 * asmts_obj[key].weight
          : 0
      )
    );
    const percentage = asmtValues.reduce((a, b) => a + b, 0);

    let gwa = 5;
    if (percentage >= 98) gwa = 1.0;
    else if (percentage >= 92) gwa = 1.25;
    else if (percentage >= 86) gwa = 1.5;
    else if (percentage >= 80) gwa = 1.75;
    else if (percentage >= 74) gwa = 2.0;
    else if (percentage >= 68) gwa = 2.25;
    else if (percentage >= 62) gwa = 2.5;
    else if (percentage >= 56) gwa = 2.75;
    else if (percentage >= 50) gwa = 3.0;

    return {
      ...row,
      percentage: percentage.toFixed(2),
      gwa: gwa.toFixed(2),
    };
  }

  function computeColumnWidth(colTitle){
    switch(colTitle){
      case "STUDENT ID":
        return 120;
      case "FIRST NAME":
      case "LAST NAME":
        return 170
      case "PERCENTAGE":
        return 130;
      case "GWA":
        return 70;
      default:
        return colTitle.length <= 17 ? 100 : colTitle.length * 5
    }
  }

  const handleDataChange = (newData) => {
    setData(newData.map((row) => computeRow(row, asmts)));
    setStatus(statusStates.unsaved);
  };

  const handleConfirmSendEmail = async () => {
    if (!emailStudent) return;

    setOpenEmailConfirmDialog(false); // close confirmation dialog
    setIsSendingEmail(true); // disable icon while sending

    try {
      await handleSendEmailSingle(emailStudent);
    } finally {
      setTimeout(() => setIsSendingEmail(false), 2000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // const handleConfirm = async (e) => {
  //   e.preventDefault();
  //   if (JSON.stringify(action) === JSON.stringify(actionStates.save)) {
  //     fetch("/api/v1/class_record", {
  //       method: "PUT",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({
  //         academic_year,
  //         semester,
  //         section_code,
  //         subject_code,
  //         data,
  //       }),
  //     }).then(async (response) => {
  //       const resp_data = await response.json();
  //       setSaveStatusText(resp_data.message);
  //       setOpenSaveStatusDialog(true);
  //       setLastSavedData(data);
  //       setStatus(statusStates.saved);
  //       setRefreshKey(prev => prev + 1);
  //     });
  //   } else if (
  //     JSON.stringify(action) === JSON.stringify(actionStates.refresh)
  //   ) {
  //     setData(lastSavedData);
  //     setStatus(statusStates.saved);
  //   }
  //   setOpenConfirmDialog(false);
  // };

  const emailIconColumn = {
    component: ({ rowData }) => (
      <img
        src={SendEmailIconBlackVer}
        alt="email"
        style={{
          width: "22px",
          height: "22px",
          display: "block",
          margin: "0 auto",
          cursor: isSendingEmail ? "not-allowed" : "pointer",
          opacity: isSendingEmail ? 0.5 : 1,
        }}
        onClick={() => {
          if (!isSendingEmail) {
            setEmailStudent(rowData);
            setOpenEmailConfirmDialog(true);
          }
        }}
      />
    ),
    disabled: true,
  };

  // Update the handleSendEmailSingle function
  const handleSendEmailSingle = async (student) => {

    const student_assessments = Object.fromEntries(
      Object.entries(student).filter(([key]) => !readOnlyColumns.includes(key))
    );

    Object.keys(student_assessments).forEach((key)=>{
      let value = student_assessments[key]
      student_assessments[key] = {
        weight: asmts[key].weight,
        max_score: asmts[key].max_score,
        score: value
      }
    })

    const emailHTML = generateGradeEmail({
      student: {
        first_name: student.first_name,
        last_name: student.last_name,
        percentage: student.percentage,
        gwa: student.gwa,
        email: student.email,
        assessments: student_assessments
      },
      subject_code,
      section_code,
      academic_year,
      semester,
      user: { name: user?.name },
    });

    const emailPayload = {
      to: student.email,
      subject: `Grades for ${subject_code} - ${section_code}`,
      html_content: emailHTML,
    };

    console.log("Email payload:", emailPayload);

    try {
      const response = await fetch("/api/class_record/send_email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(emailPayload),
      });

      const result = await response.json();

      if (response.ok) {
        setEmailStatusText(`Email successfully sent to ${student.email}`);
        setOpenEmailStatusDialog(true);
      } else {
        setEmailStatusText(
          `Failed to send email: ${result.error || result.message}`
        );
        setOpenEmailStatusDialog(true);
      }
    } catch (err) {
      setEmailStatusText("Failed to send email. Network error.");
      setOpenEmailStatusDialog(true);
    }
  };

  const handleConfirmSendEmailBatch = async () => {
    setOpenBatchEmailConfirmDialog(false);
    setIsSendingEmail(true);

    try {
      // Build emails array
      const emails_data = data.map((student, i) => {

        const student_assessments = Object.fromEntries(
          Object.entries(student).filter(([key]) => !readOnlyColumns.includes(key))
        );

        Object.keys(student_assessments).forEach((key)=>{
          let value = student_assessments[key]
          student_assessments[key] = {
            weight: asmts[key].weight,
            max_score: asmts[key].max_score,
            score: value
          }
        })

        const emailHTML = generateGradeEmail({
          student: {
            first_name: student.first_name,
            last_name: student.last_name,
            percentage: student.percentage,
            gwa: student.gwa,
            email: student.email,
            assessments: student_assessments
          },
          subject_code,
          section_code,
          academic_year,
          semester,
          user: { name: user?.name },
        });

        // Sandbox mode - sends emails to test inbox
        const SANDBOX_MODE = true;
        
        // Handle missing emails
        let toEmail;
        if (SANDBOX_MODE) {
          toEmail = `delivered+${i}@resend.dev`;
        } else {
          toEmail = student.email;
          if (!toEmail || !toEmail.includes('@')) {
            console.warn(`Invalid or missing email for student: ${student.first_name} ${student.last_name}`);
            // Skip this student or use a fallback
            return null; // We'll filter these out
          }
        }

        return {
          to: [toEmail], // Ensure this is always an array
          subject: `Grades for ${subject_code} - ${section_code}`,
          html: emailHTML, 
          text: `Grades for ${student.first_name} ${student.last_name}: ${student.percentage}% (GWA: ${student.gwa})`, 
        };
      }).filter(email => email !== null); // Filter out skipped students

      // Check if we have any emails to send
      if (emails_data.length === 0) {
        setEmailStatusText("No valid emails to send.");
        setIsSendingEmail(false);
        return;
      }

      console.log("Sending emails:", emails_data); // For debugging

      const response = await fetch("/api/class_record/send_email_batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emails: emails_data }),
      });

      const result = await response.json();

      if (response.ok) {
        setEmailStatusText("Batch emails sent successfully!");
      } else {
        setEmailStatusText(
          `Failed to send batch emails: ${result.error || result.message}`
        );
      }
    } catch (err) {
      console.error("Error sending batch emails:", err);
      setEmailStatusText("Failed to send batch emails. Network error.");
    } finally {
      setIsSendingEmail(false);
      setOpenEmailStatusDialog(true); // show status dialog
    }
  };

  const onCellBlur = async (cellData) => {
    const asmtId = cellData.cell.colId;
    const asmtScore = data[cellData.cell.row][asmtId]
    const percentage = data[cellData.cell.row].percentage
    const student_id = data[cellData.cell.row].student_id
    fetch("/api/v2/class_record", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        academic_year,
        semester,
        section_code,
        subject_code,
        asmtId,
        asmtScore,
        percentage,
        student_id
      }),
    }).then(async (response) => {
        const resp_data = await response.json();
        setRefreshKey(prev => prev + 1);
    });
  }

  useEffect(() => {
    const params = new URLSearchParams({
      academic_year,
      semester,
      section_code,
      subject_code,
    });
    fetch(`/api/class_record?${params.toString()}`)
      .then((response) => response.json())
      .then((data) => {
        if (data.assessments === null) setNoAssessments(true);
        if (data.class_records === null) setNoStudents(true);
        const mappedColumns = data.columns.map((col) => {
          if (col.key === "email") {
            return {
              ...emailIconColumn,
              title: col.title,
              id: col.key,
            };
          }

          return {
            ...keyColumn(
              col.key,
              readOnlyColumns.includes(col.key) ? textColumn : maxFloatColumn(data.assessments[col.key].max_score)
            ),
            title: col.title,
            minWidth: computeColumnWidth(col.title),
            disabled: readOnlyColumns.includes(col.key),
          };
        });

        setAsmts(data.assessments);
        const computedRows = data.class_records.map((row) =>
          computeRow(row, data.assessments)
        );
        setColumns(mappedColumns);
        setData(computedRows);
        setLastSavedData(computedRows);
      });
  }, []);

  return (
    <div className="margin-20">
      <div className="tbl-content-header">
        <div>
          <h2>Grading Table</h2>
        </div>
        <button
          className='action-button primary-red-background'
          onClick={() => setShowGrdTable(!showGrdTable)}
        >
          {showGrdTable ? 'Collapse' : 'Show'}
        </button>
      </div>
      {!noAssessments && !noStudents && showGrdTable && (<div className="grd-table">
        <div className="grd-tbl-content-header">
          {/* <div className={`cls-rcd-status-message ${status.class}`}>
            <img src={status.icon} alt={status.class}></img>
            <span className={status.class}>{status.text}</span>
          </div> */}
          <div className="cls-rcd-tab-buttons">
              <button
                className='button action-button primary-red-background'
                onClick={handlePrint}
                disabled={noStudents || noAssessments}>
                <img src={PrintIcon} className="white-icon"></img>
                Print
              </button>
            {/* <button
              className="button action-button primary-red-background"
              onClick={() => {
                setAction(actionStates.refresh);
                setOpenConfirmDialog(true);
              }}
            >
              <img src={RefreshIcon}></img>
              Refresh
            </button>
            <button
              className="button action-button primary-red-background"
              onClick={() => {
                setAction(actionStates.save);
                setOpenConfirmDialog(true);
              }}
            >
              <img src={SaveIcon}></img>
              Save
            </button> */}
            <button
              className="button action-button primary-red-background email-button"
              onClick={() => setOpenBatchEmailConfirmDialog(true)}
              disabled={isSendingEmail}
            >
              <img src={SendEmailIcon} alt="Send All Emails"></img>
              Send Emails
            </button>
          </div>
        </div>
        <DynamicDataSheetGrid
          value={data}
          onChange={handleDataChange}
          columns={columns}
          lockRows={true}
          disableExpandSelection={true}
          height={700}
          headerRowHeight={50}
          onBlur={onCellBlur}
          className="cls-record-grid"
        />
      </div>)}
      <div className="tbl-content-header ac-table">
        <div>
          <h2>Achievements Table</h2>
        </div>
        <button
          className='button action-button primary-red-background'
          onClick={() => setShowAchTable(!showAchTable)}
        >
          {showAchTable ? 'Collapse' : 'Show'}
        </button>
      </div>
      {!noAssessments && !noStudents && showAchTable && (
        <AchievementTable
          key={`${section_code}-${subject_code}-${academic_year}-${semester}-${refreshKey}`}
          sec_code={section_code}
          sub_code={subject_code}
          a_year={academic_year}
          sem={semester}
        />
      )}
      
      {/* <ConfirmationDialog
        isOpen={openConfirmDialog}
        onClose={() => setOpenConfirmDialog(false)}
        text={action.text}
        title={action.title}
        onConfirm={handleConfirm}
      ></ConfirmationDialog>
      <StatusDialog
        isOpen={openSaveStatusDialog}
        onClose={() => setOpenSaveStatusDialog(false)}
        text={saveStatusText}
        title="Save Status"
      ></StatusDialog> */}

      <ConfirmationDialog
        isOpen={openBatchEmailConfirmDialog}
        onClose={() => setOpenBatchEmailConfirmDialog(false)}
        title="Send All Emails?"
        text="Are you sure you want to send all students' grades?"
        onConfirm={handleConfirmSendEmailBatch}
      />

      <StatusDialog
        isOpen={openEmailStatusDialog}
        onClose={() => setOpenEmailStatusDialog(false)}
        title="Email Status"
        text={emailStatusText}
      />

      <ConfirmationDialog
        isOpen={openEmailConfirmDialog}
        onClose={() => setOpenEmailConfirmDialog(false)}
        title="Send Email?"
        text={`Are you sure you want to send this student's grade to ${emailStudent?.email}?`}
        onConfirm={handleConfirmSendEmail}
      />

      <StatusDialog
        isOpen={openEmailStatusDialog}
        onClose={() => setOpenEmailStatusDialog(false)}
        title="Email Status"
        text={emailStatusText}
      />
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
  );
}
