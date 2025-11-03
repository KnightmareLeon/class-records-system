import { useEffect} from "react";
import { useParams } from 'react-router-dom';
import { useTitle } from "../context/TitleContext";

export default function Section() {
  const { setTitle } = useTitle();
  const { academic_year, semester, section_code } = useParams();

  useEffect(() => {
    setTitle(`${section_code}, A.Y. ${academic_year} ${semester}`);
  }, []);

  return <h1>Section Page</h1>;
}