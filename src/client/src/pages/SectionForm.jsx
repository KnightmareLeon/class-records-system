import { useEffect } from "react";
import { useParams } from 'react-router-dom';
import { useTitle } from "../context/TitleContext";

export default function SectionForm() {
  const { setTitle } = useTitle();
  const { action, academic_year, semester, section_code } = useParams();

  const titles = {
    'add' : 'Add Section',
    'edit' : `Edit ${section_code}, A.Y. ${academic_year} ${semester}`,
    'copy' : `Duplicate ${section_code}, A.Y. ${academic_year} ${semester}`
  };
  useEffect(() => {
    setTitle(titles[action]);
  }, []);
  return (
    <div>
      <h1>Add Subject Page</h1>
    </div>
  );
}