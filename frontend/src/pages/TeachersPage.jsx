import React, { useState, useEffect } from 'react';
import { Container, Button, Modal, Form, Row, Col, Alert } from 'react-bootstrap';
import { 
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
    Paper, IconButton, Typography, Box, Divider 
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import DownloadIcon from '@mui/icons-material/Download';
import axios from 'axios';

const TeachersPage = () => {
    const [teachers, setTeachers] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({ name: '', email: '', department: '', designation: '' });
    const [uploadStatus, setUploadStatus] = useState({ show: false, message: '', severity: 'success' });

    const API_URL = 'http://localhost:5000/api/teachers';
    const UPLOAD_URL = 'http://localhost:5000/api/upload/teachers';

    useEffect(() => {
        fetchTeachers();
    }, []);

    const fetchTeachers = async () => {
        try {
            const response = await axios.get(API_URL);
            setTeachers(response.data);
        } catch (error) {
            console.error('Error fetching teachers:', error);
        }
    };

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(API_URL, formData);
            fetchTeachers();
            setShowModal(false);
            setFormData({ name: '', email: '', department: '', designation: '' });
        } catch (error) {
            console.error('Error adding teacher:', error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this teacher?')) {
            try {
                await axios.delete(`${API_URL}/${id}`);
                fetchTeachers();
            } catch (error) {
                console.error('Error deleting teacher:', error);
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
            fetchTeachers();
        } catch (error) {
            setUploadStatus({ 
                show: true, 
                message: String(error.response?.data?.message || 'Error uploading file'), 
                severity: 'danger' 
            });
        }
    };

    const downloadTemplate = () => {
        const headers = 'name,email,department,designation\n';
        const dummyData = 'Dr. Jane Doe,jane.doe@univ.edu,Computer Science,Professor\n';
        const blob = new Blob([headers + dummyData], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.setAttribute('hidden', '');
        a.setAttribute('href', url);
        a.setAttribute('download', 'teachers_template.csv');
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    return (
        <Container className="mt-4">
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4">Teachers Management</Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button variant="outline-primary" onClick={downloadTemplate}>
                        <DownloadIcon /> Template
                    </Button>
                    <label htmlFor="teacher-upload" className="mb-0">
                        <input
                            type="file"
                            id="teacher-upload"
                            style={{ display: 'none' }}
                            accept=".csv"
                            onChange={handleFileUpload}
                        />
                        <Button variant="outline-success" as="span">
                            <UploadFileIcon /> Bulk Upload
                        </Button>
                    </label>
                    <Button variant="primary" onClick={() => setShowModal(true)}>
                        <AddIcon /> Add Teacher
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
                    <TableHead sx={{ bgcolor: 'primary.main' }}>
                        <TableRow>
                            <TableCell sx={{ color: 'white' }}>Name</TableCell>
                            <TableCell sx={{ color: 'white' }}>Email</TableCell>
                            <TableCell sx={{ color: 'white' }}>Department</TableCell>
                            <TableCell sx={{ color: 'white' }}>Designation</TableCell>
                            <TableCell sx={{ color: 'white' }} align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {teachers.length > 0 ? teachers.map((teacher) => (
                            <TableRow key={teacher._id}>
                                <TableCell>{teacher.name}</TableCell>
                                <TableCell>{teacher.email}</TableCell>
                                <TableCell>{teacher.department}</TableCell>
                                <TableCell>{teacher.designation}</TableCell>
                                <TableCell align="right">
                                    <IconButton color="secondary">
                                        <EditIcon />
                                    </IconButton>
                                    <IconButton color="error" onClick={() => handleDelete(teacher._id)}>
                                        <DeleteIcon />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        )) : (
                            <TableRow>
                                <TableCell colSpan={5} align="center">No teachers found.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <Modal show={showModal} onHide={() => setShowModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Add New Teacher</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3">
                            <Form.Label>Full Name</Form.Label>
                            <Form.Control type="text" name="name" value={formData.name} onChange={handleInputChange} required />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Email</Form.Label>
                            <Form.Control type="email" name="email" value={formData.email} onChange={handleInputChange} required />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Department</Form.Label>
                            <Form.Control type="text" name="department" value={formData.department} onChange={handleInputChange} required />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Designation</Form.Label>
                            <Form.Control type="text" name="designation" value={formData.designation} onChange={handleInputChange} />
                        </Form.Group>
                        <Button variant="primary" type="submit" className="w-100">Save Teacher</Button>
                    </Form>
                </Modal.Body>
            </Modal>
        </Container>
    );
};

export default TeachersPage;
