// Email template function that can be used with props
export const generateGradeEmail = (props) => {
  const {
    student = {},
    subject_code = "N/A",
    section_code = "N/A",
    user = {},
    academic_year = "",
    semester = ""
  } = props;

  const {
    first_name = "Student",
    last_name = "",
    percentage = "0.0",
    gwa = "0.0",
    email = "",
    assessments = {}
  } = student;

  const percentageNum = parseFloat(percentage) || 0;
  let performanceStatus = "Needs Improvement";
  let performanceColor = "#c0392b"; // red-maroon default

  if (percentageNum >= 90) {
    performanceStatus = "Excellent";
    performanceColor = "#f1c40f"; // bright yellow
  } else if (percentageNum >= 80) {
    performanceStatus = "Good Standing";
    performanceColor = "#f1c40f"; // bright yellow
  } else if (percentageNum >= 75) {
    performanceStatus = "Satisfactory";
    performanceColor = "#f39c12"; // amber for mid-level
  }

  const currentYear = new Date().getFullYear();

  let assessments_rows = ""

  const asmt_td = `<td style="padding: 10px 12px; color: #555555; border-bottom: 1px solid #f0d9c2; background-color: #ffffff;">`
  Object.keys(assessments).forEach((key)=>{
    assessments_rows += `          <tr>${asmt_td}${key.replaceAll("_", " ")} (${assessments[key].weight*100}%) `
    assessments_rows += `(${assessments[key].max_score})</td>${asmt_td}${assessments[key].score}</td></tr>\n` 
  });

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Student Grades Notification</title>
    <style type="text/css">
        body, table, td, div, p, a {
            margin: 0;
            padding: 0;
            border: 0;
            font-size: 100%;
            font: inherit;
            vertical-align: baseline;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.4;
            color: #333333;
            width: 100% !important;
            margin: 0;
            padding: 0;
        }
        a[x-apple-data-detectors] {
            color: inherit !important;
            text-decoration: none !important;
        }
    </style>
</head>
<body style="background-color: #fef6f0; margin: 0; padding: 20px 0;">
    <div class="email-container" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);">
        <!-- Header Section -->
        <table width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse: collapse;">
            <tr>
                <td style="background: linear-gradient(135deg, #800000 0%, #a52a2a 100%); padding: 30px 20px; text-align: center;">
                    <h1 style="color: #f1c40f; font-size: 28px; font-weight: 600; margin: 0;">Grades Notification</h1>
                    <p style="color: rgba(241, 196, 15, 0.9); font-size: 16px; margin-top: 10px; margin-bottom: 0;">Academic Performance Report</p>
                </td>
            </tr>
        </table>

        <!-- Content Section -->
        <table width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse: collapse;">
            <tr>
                <td style="padding: 40px 30px;">
                    <h2 style="color: #800000; font-size: 22px; font-weight: 600; margin-bottom: 20px;">Dear ${first_name} ${last_name},</h2>
                    
                    <p style="color: #555555; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
                        Here are your grades for <strong>${subject_code} - ${section_code}</strong> (${academic_year} - Semester ${semester}):
                    </p>
                    
                    <!-- Grades Information Box -->
                    <table width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse: collapse; margin-bottom: 30px;">
                        <tr>
                            <td style="background-color: #fff3e0; border-left: 4px solid #800000; padding: 25px; border-radius: 0 6px 6px 0;">
                                <table width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse: collapse;">
                                    <tr>
                                        <td style="padding-bottom: 15px;">
                                            <p style="color: #555555; font-size: 16px; margin: 0 0 8px 0;">
                                                <strong style="color: #800000; display: inline-block; min-width: 140px;">Subject:</strong> 
                                                ${subject_code}
                                            </p>
                                            <p style="color: #555555; font-size: 16px; margin: 0;">
                                                <strong style="color: #800000; display: inline-block; min-width: 140px;">Section:</strong> 
                                                ${section_code}
                                            </p>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding-top: 15px; padding-bottom: 15px; border-top: 1px solid #f1c40f;">
                                            <p style="color: #555555; font-size: 18px; margin: 0 0 8px 0;">
                                                <strong style="color: #800000; display: inline-block; min-width: 140px;">Percentage:</strong> 
                                                <span style="color: #f1c40f; font-weight: 600;">${percentage}%</span>
                                            </p>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding-top: 15px; border-top: 1px solid #f1c40f;">
                                            <p style="color: #555555; font-size: 18px; margin: 0;">
                                                <strong style="color: #800000; display: inline-block; min-width: 140px;">GWA:</strong> 
                                                <span style="color: #f1c40f; font-weight: 600;">${gwa}</span>
                                            </p>
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>
                    </table>
                    
                    <!-- Performance Indicator -->
                    <table width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse: collapse; margin-bottom: 25px;">
                        <tr>
                            <td style="text-align: center; padding: 15px; background-color: #fff8e1; border-radius: 6px;">
                                <p style="color: #800000; font-size: 16px; margin: 0;">
                                    <strong>Performance Status:</strong> 
                                    <span style="color: ${performanceColor}; font-weight: 600;">${performanceStatus}</span>
                                </p>
                                <p style="color: #b9770e; font-size: 14px; margin: 8px 0 0 0;">
                                    Based on your current grade percentage
                                </p>
                            </td>
                        </tr>
                    </table>
                    
                    <!-- Additional Notes -->
                    <p style="color: #555555; font-size: 15px; line-height: 1.6; margin-bottom: 30px; padding: 15px; background-color: #fff3e0; border-radius: 6px;">
                        <strong>Note:</strong> This is an automated notification of your academic performance. 
                        If you have any questions or concerns about your grades, please contact your instructor 
                        or the academic department during office hours.
                    </p>
                    
                    <!-- Closing -->
                    <p style="color: #555555; font-size: 16px; line-height: 1.6; margin-bottom: 10px;">
                        Regards,
                    </p>
                    <p style="color: #800000; font-size: 18px; font-weight: 600; margin-top: 0;">
                        ${user?.name || "Instructor"}
                    </p>
                    <p style="color: #b9770e; font-size: 14px; margin-top: 5px;">
                        Instructor
                    </p>
                </td>
            </tr>
        </table>
        
        <div style="margin: 30px 20px; padding: 20px; background-color: #fff8f0; border-radius: 8px;">
            <h2 style="color: #800000; font-size: 22px; font-weight: 600; margin-bottom: 20px;">Assessments Breakdown</h2>

            <table width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%; border-collapse: collapse; font-size: 16px;">
                <tr>
                    <th style="background-color: #800000; color: #f1c40f; padding: 12px; text-align: left; border-bottom: 2px solid #a52a2a;">Assessments</th>
                    <th style="background-color: #800000; color: #f1c40f; padding: 12px; text-align: left; border-bottom: 2px solid #a52a2a;">Score</th>
                </tr>
                ${assessments_rows}
            </table>
        </div>

        <!-- Footer Section -->
        <table width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse: collapse;">
            <tr>
                <td style="background-color: #800000; padding: 25px 30px; text-align: center;">
                    <p style="color: rgba(241, 196, 15, 0.8); font-size: 14px; margin: 0 0 10px 0;">
                        This is an automated message from the Class Records System.
                    </p>
                    <p style="color: rgba(241, 196, 15, 0.6); font-size: 13px; margin: 0;">
                        &copy; ${currentYear} Academic Institution. All rights reserved.
                    </p>
                </td>
            </tr>
        </table>
    </div>
</body>
</html>`;
};
