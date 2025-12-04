import React from 'react';
import './PrintContent.css';

export default function PrintContent({ 
  academic_year, 
  semester, 
  section_code, 
  subject_code,
  subject_name, 
  data,
  facultyName 
}) {
  const formatFullName = (record) => {
    const lastName = record.last_name || '';
    const firstName = record.first_name || '';
    return `${lastName.toUpperCase()}, ${firstName}`;
  };

  const getCurrentDateTime = () => {
    const now = new Date();
    return now.toLocaleString('en-US', { 
      month: '2-digit',
      day: '2-digit', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true 
    });
  };

  const getRemarks = (gwa) => {
    if (!gwa) return '';
    const grade = Number(gwa);
    return grade <= 3.0 ? 'Passing' : 'Failed';
  };

  return (
    <div id="print-content">
      <div className="print-document">
        <div className="document-header">
          <h3>Mindanao State University - Iligan Institute of Technology</h3>
          <h2>Report of Grades</h2>
        </div>

        <div className="page-info">Page 1 of 1</div>

        <div className="course-info">
          <strong>SY {academic_year} {semester}</strong><br/>
          <strong>Subject: {subject_code} {section_code && `${section_code}`}     {subject_name}</strong>
        </div>

        <table className="print-table">
          <thead>
            <tr>
              <th className="col-number"></th>
              <th className="col-id">ID NO</th>
              <th className="col-name">Name</th>
              <th className="col-final">Final</th>
              <th className="col-remarks">Remarks</th>
            </tr>
          </thead>
          <tbody>
            {data && data.map((record, index) => (
              <tr key={record.student_id || index}>
                <td className="col-number">{index + 1}</td>
                <td className="col-id">{record.student_id}</td>
                <td className="col-name">{formatFullName(record)}</td>
                <td className="col-final">{record.gwa || 'P'}</td>
                <td className="col-remarks">{getRemarks(record.gwa)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="nothing-follows">
          ***** NOTHING FOLLOWS *****
        </div>

        <div className="signature-section">
          <div className="signature-row">
            <div className="signature-field">
              <div className="signature-label">DATE RECEIVED:</div>
              <div className="signature-line"></div>
            </div>
            <div className="signature-field">
              <div className="signature-label">Department</div>
              <div className="signature-line"></div>
            </div>
            <div className="signature-field">
              <div className="signature-label">College/School</div>
              <div className="signature-line"></div>
            </div>
            <div className="signature-field">
              <div className="signature-label">Registrar</div>
              <div className="signature-line"></div>
            </div>
          </div>

          <div className="signature-row">
            <div className="signature-field">
              <div className="signature-label">Signature:</div>
              <div className="signature-line"></div>
            </div>
          </div>
        </div>

        <div className="footer-section">
          <div className="footer-left">
            <div className="faculty-name">{facultyName || ''}</div>
            <div>Faculty</div>
          </div>
          <div className="footer-right">
            <div>Date/Time Printed: {getCurrentDateTime()}</div>
          </div>
        </div>
      </div>
    </div>
  );
}