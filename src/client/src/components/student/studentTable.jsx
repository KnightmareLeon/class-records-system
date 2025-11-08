import React, { useState, useEffect } from "react";
import './studentTable.css';

const StudentsTable = () => {

  return (
    <table className="students-table">
      <thead>
        <tr>
          <th>STUDENT IDS</th>
          <th>STUDENTS' NAME</th>
          <th>PROGRAM</th>
          <th>YEAR LEVEL</th>
          <th>EMAIL</th>
          <th>ACTIONS</th>
        </tr>
      </thead>

      <tbody>
      </tbody>
    </table>
  );
};

export default StudentsTable;
