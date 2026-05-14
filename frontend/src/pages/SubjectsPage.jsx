import React, { useState, useEffect } from 'react';
import { Container, Button, Modal, Form, Row, Col, Alert } from 'react-bootstrap';
import { 
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
    Paper, IconButton, Typography, Box, Chip 
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import ScienceIcon from '@mui/icons-material/Science';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import DownloadIcon from '@mui/icons-material/Download';
import axios from 'axios';

const SubjectsPage = () => {
    const [subjects, setSubjects] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({ 
        name: '', code: '', department: '', semester: '', 
        requiresLab: false, duration: 1, requiredVenueType: 'Theory' 
    });
    const [uploadStatus, setUploadStatus] = useState({ show: false, message: '', severity: 'success' });

    const venueTypes = ['Theory', 'Physics Lab', 'Bio Lab', 'Chemistry Lab', 'Computer Center', 'General Lab'];

    const API_URL = 'http://localhost:5000/api/subjects';
    const UPLOAD_URL = 'http://localhost:5000/api/upload/subjects';

    useEffect(() => {
        fetchSubjects();
    }, []);

    const fetchSubjects = async () => {
        try {
            const response = await axios.get(API_URL);
            setSubjects(response.data);
        } catch (error) {
            console.error('Error fetching subjects:', error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({ 
            ...formData, 
            [name]: type === 'checkbox' ? checked : value 
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(API_URL, formData);
            fetchSubjects();
            setShowModal(false);
            setFormData({ 
                name: '', code: '', department: '', semester: '', 
                requiresLab: false, duration: 1, requiredVenueType: 'Theory' 
            });
        } catch (error) {
            console.error('Error adding subject:', error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this subject?')) {
            try {
                await axios.delete(`${API_URL}/${id}`);
                fetchSubjects();
            } catch (error) {
                console.error('Error deleting subject:', error);
            }
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await axios.post(UPLOAD_URL, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setUploadStatus({ 
                show: true, 
                message: response.data.message, 
                severity: 'success' 
            });
            fetchSubjects();
        } catch (error) {
            setUploadStatus({ 
                show: true, 
                message: String(error.response?.data?.message || 'Error uploading file'), 
                severity: 'danger' 
            });
        }
    };

    const downloadTemplate = () => {
        const headers = 'name,code,department,semester,requiresLab,duration,requiredVenueType\n';
        const dummyData = 'Advanced AI,CS401,CSE,7,true,3,Computer Center\n';
        const blob = new Blob([headers + dummyData], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.setAttribute('hidden', '');
        a.setAttribute('href', url);
        a.setAttribute('download', 'subjects_template.csv');
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    return (
        <Container className="mt-4">
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4">Subject & Lab Mapping</Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button variant="outline-success" onClick={downloadTemplate}>
                        <DownloadIcon /> Template
                    </Button>
                    <label htmlFor="subject-upload" className="mb-0">
                        <input
                            type="file"
                            id="subject-upload"
                            style={{ display: 'none' }}
                            accept=".csv"
                            onChange={handleFileUpload}
                        />
                        <Button variant="outline-primary" as="span">
                            <UploadFileIcon /> Bulk Upload
                        </Button>
                    </label>
                    <Button variant="success" onClick={() => setShowModal(true)}>
                        <AddIcon /> Add Subject
                    </Button>
                </Box>
            </Box>

            {uploadStatus.show && (
                <Alert 
                    variant={uploadStatus.severity} 
                    onClose={() => setUploadStatus({ ...uploadStatus, show: false })} 
                    dismissible
                >
                    {uploadStatus.message}
                </Alert>
            )}

            <TableContainer component={Paper}>
                <Table>
                    <TableHead sx={{ bgcolor: 'success.main' }}>
                        <TableRow>
                            <TableCell sx={{ color: 'white' }}>Subject</TableCell>
                            <TableCell sx={{ color: 'white' }}>Code</TableCell>
                            <TableCell sx={{ color: 'white' }}>Requirement</TableCell>
                            <TableCell sx={{ color: 'white' }}>Venue Type</TableCell>
                            <TableCell sx={{ color: 'white' }}>Duration</TableCell>
                            <TableCell sx={{ color: 'white' }} align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {subjects.length > 0 ? subjects.map((subject) => (
                            <TableRow key={subject._id}>
                                <TableCell>
                                    <Typography variant="subtitle2">{subject.name}</Typography>
                                    <Typography variant="caption" color="textSecondary">{subject.department} - Sem {subject.semester}</Typography>
                                </TableCell>
                                <TableCell>{subject.code}</TableCell>
                                <TableCell>
                                    {subject.requiresLab ? (
                                        <Chip icon={<ScienceIcon />} label="Lab Required" color="primary" size="small" />
                                    ) : (
                                        <Chip label="Theory Only" variant="outlined" size="small" />
                                    )}
                                </TableCell>
                                <TableCell>
                                    <Chip label={subject.requiredVenueType} color={subject.requiresLab ? "secondary" : "default"} size="small" />
                                </TableCell>
                                <TableCell>{subject.duration} Hour(s)</TableCell>
                                <TableCell align="right">
                                    <IconButton color="secondary">
                                        <EditIcon />
                                    </IconButton>
                                    <IconButton color="error" onClick={() => handleDelete(subject._id)}>
                                        <DeleteIcon />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        )) : (
                            <TableRow>
                                <TableCell colSpan={6} align="center">No subjects found.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>Add Subject Requirement</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleSubmit}>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Subject Name</Form.Label>
                                    <Form.Control type="text" name="name" value={formData.name} onChange={handleInputChange} required />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Subject Code</Form.Label>
                                    <Form.Control type="text" name="code" value={formData.code} onChange={handleInputChange} required />
                                </Form.Group>
                            </Col>
                        </Row>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Department</Form.Label>
                                    <Form.Control type="text" name="department" value={formData.department} onChange={handleInputChange} required />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Semester</Form.Label>
                                    <Form.Control type="number" name="semester" value={formData.semester} onChange={handleInputChange} required />
                                </Form.Group>
                            </Col>
                        </Row>
                        <hr />
                        <Typography variant="subtitle1" gutterBottom>Administrative Rules</Typography>
                        <Row>
                            <Col md={4}>
                                <Form.Group className="mb-3">
                                    <Form.Check 
                                        type="checkbox" name="requiresLab" 
                                        label="Requires Lab Component" 
                                        checked={formData.requiresLab} 
                                        onChange={handleInputChange} 
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={4}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Slot Duration (Hours)</Form.Label>
                                    <Form.Control 
                                        type="number" name="duration" 
                                        min="1" max="4"
                                        value={formData.duration} 
                                        onChange={handleInputChange} 
                                    />
                                    <Form.Text className="text-muted">e.g. 3 for contiguous block</Form.Text>
                                </Form.Group>
                            </Col>
                            <Col md={4}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Mandatory Venue Type</Form.Label>
                                    <Form.Select name="requiredVenueType" value={formData.requiredVenueType} onChange={handleInputChange}>
                                        {venueTypes.map(type => <option key={type} value={type}>{type}</option>)}
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                        </Row>
                        <Button variant="success" type="submit" className="w-100 mt-3">Register Subject Rules</Button>
                    </Form>
                </Modal.Body>
            </Modal>
        </Container>
    );
};

export default SubjectsPage;
