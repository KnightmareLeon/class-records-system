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
  const ROWS_PER_PAGE = 20;
  
  const formatFullName = (record) => {
    const lastName = record.last_name || '';
    const firstName = record.first_name || '';
    return `${lastName.toUpperCase()}, ${firstName.toUpperCase()}`;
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

  const totalPages = Math.ceil((data?.length || 0) / ROWS_PER_PAGE);
  const pages = [];
  
  for (let i = 0; i < totalPages; i++) {
    const startIndex = i * ROWS_PER_PAGE;
    const endIndex = startIndex + ROWS_PER_PAGE;
    const pageData = data.slice(startIndex, endIndex);
    pages.push({ pageNumber: i + 1, data: pageData, startIndex });
  }

  return (
    <div id="print-content">
      {pages.map((page, pageIndex) => (
        <div key={pageIndex} className="print-document" style={{ pageBreakAfter: pageIndex < pages.length - 1 ? 'always' : 'auto' }}>
          {page.pageNumber === 1 && (
            <>
              <div className="document-header">
                <p>Mindanao State University - Iligan Institute of Technology</p>
                <h2>Report of Grades</h2>
              </div>
            </>
          )}

          <div className="page-info">Page {page.pageNumber} of {totalPages}</div>

          {page.pageNumber === 1 && (
            <div className="course-info">
              <p>SY {academic_year} {semester}</p><br/>
              <p>Subject: {subject_code} {section_code && `${section_code}`} {subject_name}</p>
            </div>
          )}

          <table className="print-table">
            <thead>
              <tr>
                <th className="col-number"></th>
                <th className="col-id">ID NO</th>
                <th className="col-name">Name</th>
                <th className="col-perc">Percentage</th>
                <th className="col-final">Final</th>
                <th className="col-remarks">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {page.data.map((record, index) => (
                <tr key={record.student_id || index}>
                  <td className="col-number">{page.startIndex + index + 1}</td>
                  <td className="col-id">{record.student_id}</td>
                  <td className="col-name">{formatFullName(record)}</td>
                  <td className="col-perc">{record.percentage || '0.00'}</td>
                  <td className="col-final">{record.gwa || 'P'}</td>
                  <td className="col-remarks">{getRemarks(record.gwa)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {page.pageNumber === totalPages && (
            <>
              <div className="nothing-follows">
                ***** NOTHING FOLLOWS *****
              </div>

              <table className="print-table">
                <thead>
                  <tr>
                    <th className="date-received">DATE<br/>RECEIVED:</th>
                    <th className="department">Department</th>
                    <th className="college">College/School</th>
                    <th className="registrar">Registrar</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="date-received">Signature:</td>
                    <td className="department">
                      <div className="signature-line"></div>
                    </td>
                    <td className="college">
                      <div className="signature-line"></div>
                    </td>
                    <td className="registrar">
                      <div className="signature-line"></div>
                    </td>
                  </tr>
                </tbody>
              </table>

              <div className="footer-section">
                <div className="footer-left">
                  <div className="faculty-name">{facultyName || ''}</div>
                  <div>Faculty</div>
                </div>
                <div className="footer-right">
                  <div>Date/Time Printed: {getCurrentDateTime()}</div>
                </div>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}