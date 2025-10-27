import React, { useEffect, useState } from "react";

import SubjectCard from "../components/dashboard/SubjectCard.jsx";

import './Dashboard.css'

function Dashboard() {
  const [subjects, setSubjects] = useState([]);
  useEffect(() => {
    fetch("http://127.0.0.1:5000/get_subjects")
      .then((response) => response.json())
      .then((data) => {
        setSubjects(data.subjects);
      });
  }, []);

  return (
    <div>
      <div className="subject-cards-container">
        {subjects.map((subject, index) => (
          <SubjectCard key={index} subject={subject} index={index} />
        ))}
      </div>
    </div>
  );
}

export default Dashboard;