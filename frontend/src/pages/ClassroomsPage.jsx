import React, { useState, useEffect } from 'react';
import { Container, Button, Modal, Form, Row, Col, Alert } from 'react-bootstrap';
import { 
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
    Paper, IconButton, Typography, Box, Chip, Tooltip 
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import WarningIcon from '@mui/icons-material/Warning';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import DownloadIcon from '@mui/icons-material/Download';
import axios from 'axios';

const ClassroomsPage = () => {
    const [classrooms, setClassrooms] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({ 
        roomNumber: '', capacity: '', seatCount: '', equipmentTags: '', 
        type: 'Theory', isUnderMaintenance: false, building: '' 
    });
    const [uploadStatus, setUploadStatus] = useState({ show: false, message: '', severity: 'success' });

    const venueTypes = ['Theory', 'Physics Lab', 'Bio Lab', 'Chemistry Lab', 'Computer Center', 'General Lab'];

    const API_URL = 'http://localhost:5000/api/classrooms';
    const UPLOAD_URL = 'http://localhost:5000/api/upload/venues';

    useEffect(() => {
        fetchClassrooms();
    }, []);

    const fetchClassrooms = async () => {
        try {
            const response = await axios.get(API_URL);
            setClassrooms(response.data);
        } catch (error) {
            console.error('Error fetching classrooms:', error);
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
            const payload = {
                ...formData,
                equipmentTags: formData.equipmentTags.split(',').map(tag => tag.trim()).filter(tag => tag !== '')
            };
            await axios.post(API_URL, payload);
            fetchClassrooms();
            setShowModal(false);
            setFormData({ 
                roomNumber: '', capacity: '', seatCount: '', equipmentTags: '', 
                type: 'Theory', isUnderMaintenance: false, building: '' 
            });
        } catch (error) {
            console.error('Error adding classroom:', error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this classroom?')) {
            try {
                await axios.delete(`${API_URL}/${id}`);
                fetchClassrooms();
            } catch (error) {
                console.error('Error deleting classroom:', error);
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
            fetchClassrooms();
        } catch (error) {
            setUploadStatus({ 
                show: true, 
                message: String(error.response?.data?.message || 'Error uploading file'), 
                severity: 'danger' 
            });
        }
    };

    const downloadTemplate = () => {
        const headers = 'roomNumber,capacity,seatCount,type,building,isUnderMaintenance,equipmentTags\n';
        const dummyData = 'CC-02,30,30,Computer Center,Tech Block,false,"Projector, GPUs"\n';
        const blob = new Blob([headers + dummyData], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.setAttribute('hidden', '');
        a.setAttribute('href', url);
        a.setAttribute('download', 'venues_template.csv');
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    return (
        <Container className="mt-4">
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4">Lab & Venue Management</Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button variant="outline-info" onClick={downloadTemplate}>
                        <DownloadIcon /> Template
                    </Button>
                    <label htmlFor="venue-upload" className="mb-0">
                        <input
                            type="file"
                            id="venue-upload"
                            style={{ display: 'none' }}
                            accept=".csv"
                            onChange={handleFileUpload}
                        />
                        <Button variant="outline-primary" as="span">
                            <UploadFileIcon /> Bulk Upload
                        </Button>
                    </label>
                    <Button variant="info" className="text-white" onClick={() => setShowModal(true)}>
                        <AddIcon /> Add Venue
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
                    <TableHead sx={{ bgcolor: 'info.main' }}>
                        <TableRow>
                            <TableCell sx={{ color: 'white' }}>Room</TableCell>
                            <TableCell sx={{ color: 'white' }}>Type</TableCell>
                            <TableCell sx={{ color: 'white' }}>Capacity/Seats</TableCell>
                            <TableCell sx={{ color: 'white' }}>Equipment</TableCell>
                            <TableCell sx={{ color: 'white' }}>Status</TableCell>
                            <TableCell sx={{ color: 'white' }} align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {classrooms.length > 0 ? classrooms.map((room) => (
                            <TableRow key={room._id} sx={{ bgcolor: room.isUnderMaintenance ? '#f5f5f5' : 'inherit' }}>
                                <TableCell>
                                    <Typography variant="subtitle2">{room.roomNumber}</Typography>
                                    <Typography variant="caption" color="textSecondary">{room.building}</Typography>
                                </TableCell>
                                <TableCell>
                                    <Chip 
                                        label={room.type} 
                                        color={room.type === 'Theory' ? 'primary' : 'secondary'} 
                                        size="small" 
                                    />
                                </TableCell>
                                <TableCell>{room.capacity} / {room.seatCount || room.capacity}</TableCell>
                                <TableCell>
                                    {room.equipmentTags?.map((tag, i) => (
                                        <Chip key={i} label={tag} variant="outlined" size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                                    ))}
                                </TableCell>
                                <TableCell>
                                    {room.isUnderMaintenance ? (
                                        <Tooltip title="Under Maintenance - Excluded from random generation">
                                            <Chip icon={<WarningIcon />} label="Maintenance" color="error" size="small" />
                                        </Tooltip>
                                    ) : (
                                        <Chip label="Available" color="success" size="small" />
                                    )}
                                </TableCell>
                                <TableCell align="right">
                                    <IconButton color="secondary">
                                        <EditIcon />
                                    </IconButton>
                                    <IconButton color="error" onClick={() => handleDelete(room._id)}>
                                        <DeleteIcon />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        )) : (
                            <TableRow>
                                <TableCell colSpan={6} align="center">No venues found.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>Add Specialized Venue</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleSubmit}>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Room Number / ID</Form.Label>
                                    <Form.Control type="text" name="roomNumber" value={formData.roomNumber} onChange={handleInputChange} required />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Venue Type</Form.Label>
                                    <Form.Select name="type" value={formData.type} onChange={handleInputChange}>
                                        {venueTypes.map(type => <option key={type} value={type}>{type}</option>)}
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                        </Row>
                        <Row>
                            <Col md={4}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Total Capacity</Form.Label>
                                    <Form.Control type="number" name="capacity" value={formData.capacity} onChange={handleInputChange} required />
                                </Form.Group>
                            </Col>
                            <Col md={4}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Seat Count</Form.Label>
                                    <Form.Control type="number" name="seatCount" value={formData.seatCount} onChange={handleInputChange} />
                                </Form.Group>
                            </Col>
                            <Col md={4}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Building / Block</Form.Label>
                                    <Form.Control type="text" name="building" value={formData.building} onChange={handleInputChange} />
                                </Form.Group>
                            </Col>
                        </Row>
                        <Form.Group className="mb-3">
                            <Form.Label>Equipment Tags (comma separated)</Form.Label>
                            <Form.Control 
                                type="text" name="equipmentTags" 
                                placeholder="e.g. Projector, GPUs, Chemical Sink" 
                                value={formData.equipmentTags} 
                                onChange={handleInputChange} 
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Check 
                                type="checkbox" name="isUnderMaintenance" 
                                label="Mark as Under Maintenance (Unavailable for scheduling)" 
                                checked={formData.isUnderMaintenance} 
                                onChange={handleInputChange} 
                            />
                        </Form.Group>
                        <Button variant="info" type="submit" className="w-100 text-white">Register Venue</Button>
                    </Form>
                </Modal.Body>
            </Modal>
        </Container>
    );
};

export default ClassroomsPage;
