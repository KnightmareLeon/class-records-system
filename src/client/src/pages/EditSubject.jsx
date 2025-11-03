import { useEffect} from "react";
import { useTitle } from "../context/TitleContext";

export default function EditSubject(){
  const { setTitle } = useTitle();

  useEffect(() => {
    setTitle("Edit Subject");
  }, []);
  
  return <h1>Edit Subject Page</h1>;
}