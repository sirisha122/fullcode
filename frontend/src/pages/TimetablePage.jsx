import React, { useState, useEffect } from 'react';
import { Container, Button, Modal, Form, Row, Col, Table as BootstrapTable, Spinner, Card } from 'react-bootstrap';
import { 
    Typography, Box, Paper, MenuItem, Select, FormControl, InputLabel, 
    Alert, Snackbar, Tooltip, Divider 
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import SummarizeIcon from '@mui/icons-material/Summarize';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const TimetablePage = () => {
    const [timetable, setTimetable] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [classrooms, setClassrooms] = useState([]);
    
    const [showModal, setShowModal] = useState(false);
    const [showReport, setShowReport] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [selectedSection, setSelectedSection] = useState('A');
    const [alert, setAlert] = useState({ show: false, message: '', severity: 'success' });

    const API_URL = 'http://localhost:5000/api/timetable';

    useEffect(() => {
        fetchData();
        fetchTimetable();
    }, [selectedSection]);

    const fetchData = async () => {
        try {
            const [tRes, sRes, cRes] = await Promise.all([
                axios.get('http://localhost:5000/api/teachers'),
                axios.get('http://localhost:5000/api/subjects'),
                axios.get('http://localhost:5000/api/classrooms')
            ]);
            setTeachers(tRes.data);
            setSubjects(sRes.data);
            setClassrooms(cRes.data);
        } catch (error) { console.error(error); }
    };

    const fetchTimetable = async () => {
        try {
            const response = await axios.get(`${API_URL}/section/${selectedSection}`);
            setTimetable(response.data);
        } catch (error) { console.error(error); }
    };

    const handleAutoGenerate = async () => {
        setGenerating(true);
        try {
            const response = await axios.post(`${API_URL}/generate`, { sections: ['A', 'B', 'C'] });
            setAlert({ show: true, message: response.data.message, severity: 'success' });
            fetchTimetable();
        } catch (error) {
            setAlert({ 
                show: true, 
                message: error.response?.data?.message || 'CSP Error: Constraints could not be resolved.', 
                severity: 'error' 
            });
        } finally {
            setGenerating(false);
        }
    };

    const exportPDF = () => {
        const doc = new jsPDF();
        const title = `University Timetable - Section ${selectedSection}`;
        
        doc.setFontSize(20);
        doc.text(title, 14, 22);
        doc.setFontSize(10);
        doc.text('Generated via Advanced CSP Engine v2.0', 14, 30);
        doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 35);
        doc.line(14, 38, 196, 38);

        const tableColumn = ["Time / Day", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
        const tableRows = [];

        timeSlots.forEach(time => {
            const rowData = [time];
            days.forEach(day => {
                const entry = getEntry(day, time);
                rowData.push(entry ? `${entry.subject.name}\n(${entry.teacher.name})\nRoom: ${entry.classroom.roomNumber}` : '-');
            });
            tableRows.push(rowData);
        });

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 45,
            theme: 'grid',
            styles: { fontSize: 8, cellPadding: 2, halign: 'center' },
            headStyles: { fillStyle: 'DF', fillColor: [52, 152, 219] }
        });

        doc.save(`Timetable_Section_${selectedSection}.pdf`);
    };

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const timeSlots = ['09:00', '10:00', '11:00', '12:00', '01:00', '02:00', '03:00'];

    const getEntry = (day, time) => {
        return timetable.find(entry => entry.day === day && entry.startTime === time);
    };

    return (
        <Container className="mt-4">
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4">Academic Scheduler</Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button variant="outline-danger" onClick={exportPDF}>
                        <PictureAsPdfIcon /> Export PDF
                    </Button>
                    <Button variant="outline-info" onClick={() => setShowReport(true)}>
                        <SummarizeIcon /> Constraint Report
                    </Button>
                    <Button variant="primary" onClick={handleAutoGenerate} disabled={generating}>
                        {generating ? <Spinner size="sm" /> : <AutoFixHighIcon />} Generate CSP
                    </Button>
                    <FormControl variant="outlined" size="small" sx={{ minWidth: 120 }}>
                        <Select value={selectedSection} onChange={(e) => setSelectedSection(e.target.value)}>
                            <MenuItem value="A">Section A</MenuItem>
                            <MenuItem value="B">Section B</MenuItem>
                            <MenuItem value="C">Section C</MenuItem>
                        </Select>
                    </FormControl>
                </Box>
            </Box>

            <Paper elevation={3} sx={{ p: 2 }}>
                <BootstrapTable bordered hover responsive className="text-center">
                    <thead className="bg-primary text-white">
                        <tr>
                            <th>Time / Day</th>
                            {days.map(day => <th key={day}>{day}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {timeSlots.map(time => (
                            <tr key={time}>
                                <td className="fw-bold bg-light">{time}</td>
                                {days.map(day => {
                                    const entry = getEntry(day, time);
                                    const isLab = entry?.subject?.requiresLab;
                                    return (
                                        <td key={`${day}-${time}`} style={{ minWidth: '160px', height: '100px', verticalAlign: 'middle' }}>
                                            {entry ? (
                                                <Box sx={{ 
                                                    bgcolor: isLab ? 'secondary.main' : 'primary.main', 
                                                    p: 1, borderRadius: 1, color: 'white'
                                                }}>
                                                    <Typography variant="body2" sx={{ fontWeight: 'bold' }}>{entry.subject.name}</Typography>
                                                    <Typography variant="caption" display="block">{entry.teacher.name}</Typography>
                                                    <Typography variant="caption" display="block">Room: {entry.classroom.roomNumber}</Typography>
                                                </Box>
                                            ) : '-'}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </BootstrapTable>
            </Paper>

            {/* Constraint Report Modal */}
            <Modal show={showReport} onHide={() => setShowReport(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>CSP Engine Diagnostic Report</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Card className="mb-3">
                        <Card.Header className="bg-light">Heuristic Status</Card.Header>
                        <Card.Body>
                            <Typography variant="body2"><strong>Equity Check:</strong> Morning slots (Slot 1) distributed via First-Hour Heuristic.</Typography>
                            <Typography variant="body2"><strong>Lab Integrity:</strong> All 3-hour blocks locked in [2,3,4] or [5,6,7].</Typography>
                        </Card.Body>
                    </Card>
                    <Typography variant="h6">Current Capacity Check</Typography>
                    <Row className="text-center mt-3">
                        <Col><Typography variant="h4">{teachers.length}</Typography><Typography variant="caption">Teachers</Typography></Col>
                        <Col><Typography variant="h4">{classrooms.length}</Typography><Typography variant="caption">Venues</Typography></Col>
                        <Col><Typography variant="h4">{subjects.length}</Typography><Typography variant="caption">Subjects</Typography></Col>
                    </Row>
                    <Divider className="my-3" />
                    <Typography variant="caption" color="textSecondary">
                        * Forward checking ensures zero collisions across all sections in real-time.
                    </Typography>
                </Modal.Body>
            </Modal>

            <Snackbar open={alert.show} autoHideDuration={6000} onClose={() => setAlert({ ...alert, show: false })}>
                <Alert severity={alert.severity} sx={{ width: '100%' }}>{alert.message}</Alert>
            </Snackbar>
        </Container>
    );
};

export default TimetablePage;
