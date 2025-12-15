import { useEffect, useState } from "react";
import { useParams, useLocation } from 'react-router-dom';
import { useTitle } from "../../context/TitleContext";
import { Tabs, TabList, Tab, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css";
import './Section.css'

//Import Tabs
import AssessmentsTab from "./tabs/AssessmentsTab";
import ClassRecordsTab from "./tabs/ClassRecordsTab";
import StudentsTab from "./tabs/StudentsTab";

export default function Section() {
  const { setTitle } = useTitle();
  const { academic_year, semester, section_code, subject_code } = useParams();
  const location = useLocation();
  const [subject_name, setSubjectName] = useState('');
  const [tabIndex, setTabIndex] = useState(location.state?.activeTab || 0);

  useEffect(() => {
    const fetchSectionDetails = async () => {
        const params = new URLSearchParams({
          academic_year,
          semester,
          section_code,
          subject_code
        });
        
        const response = await fetch(`/api/section/details?${params.toString()}`);
        const data = await response.json();
        setSubjectName(data.subject_name || '');
    };

    fetchSectionDetails();
    setTitle(`${subject_code} ${section_code}, A.Y. ${academic_year} ${semester}`);
  }, [academic_year, semester, section_code, subject_code, setTitle]);

  useEffect(() => {
    if (location.state?.activeTab !== undefined) {
      setTabIndex(location.state.activeTab);
    }
  }, [location.state]);

  return (
    <Tabs 
      focusTabOnClick={false}
      selectedIndex={tabIndex}
      onSelect={(index) => setTabIndex(index)}
    >
      <TabList>
        <Tab>Class Records</Tab>
        <Tab>Assessments</Tab>
        <Tab>Students</Tab>
      </TabList>

      <TabPanel className={''}>
        <ClassRecordsTab 
          academic_year={academic_year}
          semester={semester}
          section_code={section_code}
          subject_code={subject_code}
          subject_name={subject_name}
        />
      </TabPanel>
      <TabPanel>
        <AssessmentsTab 
          academic_year={academic_year}
          semester={semester}
          section_code={section_code}
          subject_code={subject_code}
        />
      </TabPanel>
      <TabPanel>
        <StudentsTab 
          academic_year={academic_year}
          semester={semester}
          section_code={section_code}
          subject_code={subject_code}
        />
      </TabPanel>
    </Tabs>
  );
}