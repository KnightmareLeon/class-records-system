import { useState, useEffect } from 'react';
import './achievementTable.css';

export default function AchievementTable({ sec_code, sub_code, a_year, sem }) {
  const [achievementData, setAchievementData] = useState([]);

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

  return (
    <div>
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
        </table>
      </div>
    </div>
  );
}
