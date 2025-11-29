import PersonalDetails from "../components/profile/PersonalDetails";
import AdministrativeLoad from "../components/profile/AdministrativeLoad";
import SideProfile from "../components/profile/SideProfile";
import { useTitle } from "../context/TitleContext";
import { useEffect } from "react";

export default function Profile() {
  const { setTitle } = useTitle();

  useEffect(() => {
    setTitle("Profile");
  }, []);

  return (
    <div className="page-container profile-grid">
      <div className="left-column">
        <SideProfile />
      </div>

      <div className="right-column">
        <AdministrativeLoad />
      </div>
    </div>
  );
}
