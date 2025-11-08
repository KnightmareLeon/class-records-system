import React,  { useState } from 'react';
import './studentSearchBar.css';

const StudentSearchBar = () => {
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <div>
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="search-input"
      />
    </div>
  );
};

export default StudentSearchBar;