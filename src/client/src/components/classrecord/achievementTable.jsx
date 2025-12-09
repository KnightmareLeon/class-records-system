import { useState, useEffect } from 'react';
import './achievementTable.css';

export default function AchievementTable({ sec_code, sub_code, a_year, sem }) {
  const [achievementData, setAchievementData] = useState([]);
  const [targetPercent, setTargetPercent] = useState(60);
  const totalStudents = achievementData.length > 0 ? achievementData[0].total_students : 0;


  useEffect(() => {
    setAchievementData([]);
    fetchCLO();
  }, [sec_code, sub_code, a_year, sem]);


  const fetchCLO = async () => {
    try {
      const response = await fetch(
        `/api/achievements?section_code=${sec_code}&subject_code=${sub_code}&academic_year=${a_year}&semester=${sem}`
      );
      const data = await response.json();

      if (data.success) {
        setAchievementData(data.data);
      } else {
        console.error('Error fetching CLOs:', data.error);
      }
    } catch (error) {
      console.error('Error fetching CLO:', error);
    }
  };

  const uniqueLOs = [...new Set(achievementData.flatMap(student =>
    student.clo_info.map(clo => clo.learning_outcome_code)
  ))].sort();

  // Compute column averages for each CLO
  const loaAverages = uniqueLOs.map(loCode => {
    let total = 0;
    let count = 0;

    achievementData.forEach(student => {
      const clo = student.clo_info.find(c => c.learning_outcome_code === loCode);

      if (clo) {
        total += clo.average_normalized;
        count++;
      }
    });

    return count > 0 ? (total / count) : 0;
  });

  const passedCountByLO = {};
  uniqueLOs.forEach(loCode => {
    let count = 0;
    achievementData.forEach(student => {
      const clo = student.clo_info.find(c => c.learning_outcome_code === loCode);
      if (clo && clo.average_normalized >= targetPercent) {
        count++;
      }
    });
    passedCountByLO[loCode] = count;
  });

  const passedPercentByLO = {};
  uniqueLOs.forEach(lo => {
    const count = passedCountByLO[lo];
    passedPercentByLO[lo] = totalStudents > 0 ? ((count / totalStudents) * 100).toFixed(2) : "0.00";
  });

  return (
    <div>

      <div style={{ marginBottom: "10px", marginTop: "30px" }}>
        <label style={{ fontWeight: "bold" }}>
          Course Target (%):{" "}
          <input
            type="number"
            value={targetPercent}
            max={100}
            min={0}
            onChange={(e) => {
              let value = e.target.value;

              if (value.startsWith("0") && value.length > 1) {
                value = value.replace(/^0+/, "");
              }

              value = Number(value);
              if (value > 100) value = 100;
              if (value < 0 || isNaN(value)) value = 0;

              setTargetPercent(value);
            }}
            onBlur={() => {
              if (targetPercent > 100) setTargetPercent(100);
              if (targetPercent < 0) setTargetPercent(0);
            }}
            style={{ width: "70px", height: "25px", textAlign: "center" }}
          />

        </label>
      </div>



      <div className="table-container">
        <table className="achievement-table">
          <thead>
            <tr>
              <th>Name</th>
              {uniqueLOs.map(loCode => (
                <th key={loCode}>LO{loCode}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {achievementData.map(student => (
              <tr key={student.student_id}>
                <td>{student.first_name} {student.last_name}</td>
                {uniqueLOs.map(loCode => {
                  const clo = student.clo_info.find(c => c.learning_outcome_code === loCode);
                  return <td key={loCode}>{clo ? clo.average_normalized.toFixed(2) + "%" : "-"}</td>;
                })}
              </tr>
            ))}

          </tbody>
          <tfoot>
            <tr className="totals-row">
              <td><strong>Average</strong></td>
              {loaAverages.map((avg, index) => (
                <td key={index}><strong>{avg.toFixed(2)}%</strong></td>
              ))}
            </tr>

            <tr className="summary-good-standing">
              <td><strong>Good standing students</strong></td>
              {uniqueLOs.map(lo => (
                <td key={lo}>
                  <strong>{passedCountByLO[lo]}</strong>
                </td>
              ))}
            </tr>

            <tr className="summary-course-attainment">
              <td><strong>Course attainment</strong></td>
              {uniqueLOs.map(lo => (
                <td key={lo}>
                  <strong>{passedPercentByLO[lo]}%</strong>
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
