import { useEffect} from "react";
import { useParams } from 'react-router-dom';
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

  useEffect(() => {
    setTitle(`${subject_code} ${section_code}, A.Y. ${academic_year} ${semester}`);
  }, []);

  return (
    <Tabs focusTabOnClick={false} >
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