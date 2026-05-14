import React, { useState, useEffect } from 'react';
import { Container, Form, Button, Card, Row, Col, Alert } from 'react-bootstrap';
import axios from 'axios';

const Profile = () => {
    const [profileData, setProfileData] = useState({
        experience: 0,
        preferredSubjects: [
            { subjectId: '', subjectName: '', timesTaught: 0, nptelCertificate: false },
            { subjectId: '', subjectName: '', timesTaught: 0, nptelCertificate: false },
            { subjectId: '', subjectName: '', timesTaught: 0, nptelCertificate: false },
            { subjectId: '', subjectName: '', timesTaught: 0, nptelCertificate: false },
            { subjectId: '', subjectName: '', timesTaught: 0, nptelCertificate: false }
        ]
    });
    const [subjects, setSubjects] = useState([]);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const profile = JSON.parse(localStorage.getItem('profile'));
                if (!profile) return;

                // Fetch Subjects
                const subRes = await axios.get('http://localhost:5000/api/subjects');
                setSubjects(subRes.data);

                // Fetch Profile
                const { data } = await axios.get('http://localhost:5000/api/auth/profile', {
                    headers: { Authorization: `Bearer ${profile.token}` }
                });
                
                const prefSubjects = [...(data.preferredSubjects || [])];
                while (prefSubjects.length < 5) {
                    prefSubjects.push({ subjectId: '', subjectName: '', timesTaught: 0, nptelCertificate: false });
                }
                
                setProfileData({
                    experience: data.experience || 0,
                    preferredSubjects: prefSubjects.slice(0, 5)
                });
            } catch (err) {
                console.error(err);
            }
        };
        fetchData();
    }, []);

    const handleSubjectChange = (index, field, value) => {
        const newSubjects = [...profileData.preferredSubjects];
        
        if (field === 'subjectId') {
            const selectedSubject = subjects.find(s => s._id === value);
            newSubjects[index].subjectId = value;
            newSubjects[index].subjectName = selectedSubject ? selectedSubject.name : '';
        } else {
            newSubjects[index][field] = value;
        }
        
        setProfileData({ ...profileData, preferredSubjects: newSubjects });
    };

    const getAvailableSubjects = (currentIndex) => {
        const selectedIds = profileData.preferredSubjects
            .map((s, idx) => idx !== currentIndex ? s.subjectId : null)
            .filter(id => id);
        
        return subjects.filter(s => !selectedIds.includes(s._id));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const profile = JSON.parse(localStorage.getItem('profile'));
            await axios.put('http://localhost:5000/api/auth/profile', profileData, {
                headers: { Authorization: `Bearer ${profile.token}` }
            });
            setMessage('Willingness updated successfully!');
            setError('');
        } catch (err) {
            setError('Failed to update willingness');
            setMessage('');
        }
    };

    return (
        <Container className="mt-5">
            <Card className="shadow-sm border-0">
                <Card.Body className="p-4">
                    <h2 className="mb-4">Faculty Willingness</h2>
                    {message && <Alert variant="success">{message}</Alert>}
                    {error && <Alert variant="danger">{error}</Alert>}
                    <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-4">
                            <Form.Label className="fw-bold">Total Experience (Years)</Form.Label>
                            <Form.Control 
                                type="number" 
                                value={profileData.experience}
                                onChange={(e) => setProfileData({...profileData, experience: e.target.value})}
                                required
                            />
                        </Form.Group>

                        <h5 className="mb-3 fw-bold">Preferred Subjects (Top 5 Preferences)</h5>
                        {profileData.preferredSubjects.map((pref, index) => (
                            <Card key={index} className="mb-3 border-light bg-light">
                                <Card.Body>
                                    <h6 className="fw-bold text-primary mb-3">Preference {index + 1}</h6>
                                    <Row className="align-items-end g-3">
                                        <Col md={5}>
                                            <Form.Label>Select Subject</Form.Label>
                                            <Form.Select 
                                                value={pref.subjectId}
                                                onChange={(e) => handleSubjectChange(index, 'subjectId', e.target.value)}
                                            >
                                                <option value="">-- Choose Subject --</option>
                                                {getAvailableSubjects(index).map(s => (
                                                    <option key={s._id} value={s._id}>{s.name} ({s.code})</option>
                                                ))}
                                            </Form.Select>
                                        </Col>
                                        <Col md={3}>
                                            <Form.Label>Times Taught</Form.Label>
                                            <Form.Control 
                                                type="number"
                                                value={pref.timesTaught}
                                                onChange={(e) => handleSubjectChange(index, 'timesTaught', e.target.value)}
                                                min="0"
                                            />
                                        </Col>
                                        <Col md={4} className="pb-2">
                                            <Form.Check 
                                                type="checkbox"
                                                label="NPTEL Certificate Available"
                                                checked={pref.nptelCertificate}
                                                onChange={(e) => handleSubjectChange(index, 'nptelCertificate', e.target.checked)}
                                            />
                                        </Col>
                                    </Row>
                                </Card.Body>
                            </Card>
                        ))}

                        <Button variant="primary" type="submit" className="px-5 mt-3 shadow-sm">
                            Save Willingness
                        </Button>
                    </Form>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default Profile;
