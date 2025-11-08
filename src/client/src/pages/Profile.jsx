import { useEffect } from "react";
import { useTitle } from "../context/TitleContext";

export default function Profile() {
  const { setTitle } = useTitle();

  useEffect(() => {
    setTitle("Profile");
  }, []);
  return <h1>Profile Page</h1>;
}