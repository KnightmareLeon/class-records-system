import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

import './VisualizeAssessment.css';

export default function VisualizeAssessment() {
    const { academic_year, semester, section_code, subject_code } = useParams();
    const [chartData, setChartData] = useState([]);

    useEffect(() => {
        fetchAssessmentData();
    }, [academic_year, semester, section_code, subject_code]);

    const fetchAssessmentData = async () => {
        try {
            const semesterNumber = getSemesterNumber(semester);
            const params = new URLSearchParams({
                section_code: section_code,
                academic_year: academic_year,
                semester: semesterNumber,
                subject_code: subject_code
            });

            const response = await fetch(`http://127.0.0.1:5000/api/section/assessments?${params}`);
            const data = await response.json();

            const outcomeCounts = {};

            data.assessments.forEach(assessment => {
                assessment.linked_outcomes?.forEach(outcomeCode => {
                    outcomeCounts[outcomeCode] = (outcomeCounts[outcomeCode] || 0) + 1;
                });
            });

            const formattedData = Object.entries(outcomeCounts).map(([code, count]) => ({
                name: `LO${code}`,
                assessments: count
            }));

            setChartData(formattedData);
        } catch (error) {
            console.error('Error fetching assessment data:', error);
        }
    };

    const getSemesterNumber = (sem) => {
        if (typeof sem === 'string') {
            const lower = sem.toLowerCase();
            if (lower.includes('summer')) return 3;
            const num = sem.split(' ')[0];
            return parseInt(num);
        }
        return sem;
    };

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

    return (
        <div className="visualize-container">
            <h2>Assessments Overview</h2>

            <div className="cards-row">
                <div className="card">
                    <div className="card-header">
                        <h2>Assessments per Learning Outcome</h2>
                    </div>
                    <div className="card-body">
                        <div style={{ width: '100%', height: '400px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="assessments" fill="#8884d8" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <div className="card-header">
                        <h2>Assessment Distribution</h2>
                    </div>
                    <div className="card-body">
                        <div style={{ width: '100%', height: '400px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={chartData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                        outerRadius={120}
                                        fill="#8884d8"
                                        dataKey="assessments"
                                    >
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}