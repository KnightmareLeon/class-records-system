import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

import './VisualizeAssessment.css';

export default function VisualizeAssessment() {
    const { academic_year, semester, section_code, subject_code } = useParams();
    const navigate = useNavigate();
    const [chartData, setChartData] = useState([]);
    const [typeChartData, setTypeChartData] = useState([]);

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

            const typeCounts = {};
            data.assessments.forEach(assessment => {
                const type = assessment.type;
                typeCounts[type] = (typeCounts[type] || 0) + 1;
            });

            const typeData = Object.entries(typeCounts).map(([type, count]) => ({
                name: type,
                value: count
            }));

            setTypeChartData(typeData);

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

    const handleBackClick = () => {
        navigate(`/section/${academic_year}/${semester}/${section_code}/${subject_code}`, {
            state: { activeTab: 1 }
        });
    };

    const COLORS = ['#A51D22', '#2563EB', '#9333EA', '#16A34A', '#4F46E5', '#EAB308', '#22D3EE'];
    
    return (
        <div className="visualize-container">
            <div className="back-button-container">
                <button 
                    onClick={handleBackClick}
                    className="button action-button primary-red-background"
                >
                    ← Back to Assessments
                </button>
            </div>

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
                                    <YAxis
                                        label={{
                                            value: 'Number of Assessments',
                                            angle: -90,
                                            position: 'insideLeft',
                                            style: { textAnchor: 'middle' }
                                        }}
                                    />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="assessments" fill="#a51d22" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <div className="card-header">
                        <h2>Assessment Distribution by Type</h2>
                    </div>
                    <div className="card-body">
                        <div style={{ width: '100%', height: '400px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={typeChartData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percent, value }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                                        outerRadius={120}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {typeChartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value) => [value, 'Assessments']} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}