import { useEffect, useState } from "react";
import {
  DynamicDataSheetGrid,
  textColumn,
  floatColumn,
  keyColumn,
} from "react-datasheet-grid";

import ConfirmationDialog from "../../../components/utils/ConfirmationDialog";
import StatusDialog from "../../../components/utils/StatusDialog";

import WarningIcon from "../../../assets/exclamation-circle.svg";
import CheckIcon from "../../../assets/check-circle.svg";
import SaveIcon from "../../../assets/floppy-fill.svg";
import RefreshIcon from "../../../assets/arrow-clockwise.svg";
import SendEmailIcon from "../../../assets/sendicon.png";
import SendEmailIconBlackVer from "../../../assets/sendemailiconblack.png";
import { generateGradeEmail } from "../../../utils/emailTemplate";

import { useAuth } from "../../../context/AuthContext";

import "./ClassRecordsTab.css";

export default function ClassRecordsTab({
  academic_year,
  semester,
  section_code,
  subject_code,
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

  const [openEmailStatusDialog, setOpenEmailStatusDialog] = useState(false);
  const [emailStatusText, setEmailStatusText] = useState("");

  /* CASE WHERE THERE ARE NO STUDENTS AND ASSESSMENTS YET */
  const [noStudents, setNoStudents] = useState(false);
  const [noAssessments, setNoAssessments] = useState(false);
  const readOnlyColumns = [
    "student_id",
    "first_name",
    "last_name",
    "email",
    "percentage",
    "gwa",
  ];

  const { user } = useAuth();

  function computeRow(row, asmts_obj) {
    const asmtValues = Object.keys(asmts_obj).map((key) =>
      Number(
        row[key]
          ? (row[key] / asmts_obj[key].max_score) * 100 * asmts_obj[key].weight
          : 0
      )
    );
    console.log(asmtValues);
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

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (JSON.stringify(action) === JSON.stringify(actionStates.save)) {
      fetch("/api/class_record", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          academic_year,
          semester,
          section_code,
          subject_code,
          data,
        }),
      }).then(async (response) => {
        const resp_data = await response.json();
        setSaveStatusText(resp_data.message);
        setOpenSaveStatusDialog(true);
        setLastSavedData(data);
        setStatus(statusStates.saved);
      });
    } else if (
      JSON.stringify(action) === JSON.stringify(actionStates.refresh)
    ) {
      setData(lastSavedData);
      setStatus(statusStates.saved);
    }

    setOpenConfirmDialog(false);
  };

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
    const emailHTML = generateGradeEmail({
      student: {
        first_name: student.first_name,
        last_name: student.last_name,
        percentage: student.percentage,
        gwa: student.gwa,
        email: student.email,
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
              readOnlyColumns.includes(col.key) ? textColumn : floatColumn
            ),
            title: col.title,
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
      <div className="cls-rcd-content-header">
        <div className={`cls-rcd-status-message ${status.class}`}>
          <img src={status.icon}></img>
          <span className={status.class}>{status.text}</span>
        </div>
        <div className="cls-rcd-tab-buttons">
          <button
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
          </button>
        </div>
      </div>
      {!noAssessments && !noStudents && (
        <DynamicDataSheetGrid
          value={data}
          onChange={handleDataChange}
          columns={columns}
          lockRows={true}
          disableExpandSelection={true}
        />
      )}
      <ConfirmationDialog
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
      ></StatusDialog>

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
    </div>
  );
}
