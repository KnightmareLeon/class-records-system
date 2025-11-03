import { useEffect } from "react";
import { useTitle } from "../context/TitleContext";

export default function AddSubject() {
  const { setTitle } = useTitle();

  useEffect(() => {
    setTitle("Add Subject");
  }, []);
  return (
    <div>
      <h1>Add Subject Page</h1>
    </div>
  );
}