import React from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { Typography, Box, Grid, Paper } from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import BookIcon from '@mui/icons-material/Book';
import MeetingRoomIcon from '@mui/icons-material/MeetingRoom';
import EventNoteIcon from '@mui/icons-material/EventNote';

const Dashboard = () => {
    const stats = [
        { title: 'Teachers', count: 0, icon: <PeopleIcon fontSize="large" color="primary" /> },
        { title: 'Subjects', count: 0, icon: <BookIcon fontSize="large" color="secondary" /> },
        { title: 'Classrooms', count: 0, icon: <MeetingRoomIcon fontSize="large" color="success" /> },
        { title: 'Timetable Entries', count: 0, icon: <EventNoteIcon fontSize="large" color="warning" /> },
    ];

    return (
        <Container className="mt-4">
            <Typography variant="h4" gutterBottom>
                Dashboard Overview
            </Typography>
            <Grid container spacing={3}>
                {stats.map((stat, index) => (
                    <Grid item xs={12} sm={6} md={3} key={index}>
                        <Paper elevation={2} sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
                            {stat.icon}
                            <Box>
                                <Typography variant="h6">{stat.title}</Typography>
                                <Typography variant="h4">{stat.count}</Typography>
                            </Box>
                        </Paper>
                    </Grid>
                ))}
            </Grid>
            
            <Box sx={{ mt: 5 }}>
                <Typography variant="h5" gutterBottom>
                    Quick Actions
                </Typography>
                <Row>
                    <Col md={4}>
                        <Card className="mb-3">
                            <Card.Body>
                                <Card.Title>Generate Timetable</Card.Title>
                                <Card.Text>
                                    Create a new schedule for the upcoming semester.
                                </Card.Text>
                                <Card.Link href="/timetable">Go to Timetable</Card.Link>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={4}>
                        <Card className="mb-3">
                            <Card.Body>
                                <Card.Title>Manage Staff</Card.Title>
                                <Card.Text>
                                    Add or update teacher profiles and departments.
                                </Card.Text>
                                <Card.Link href="/teachers">Manage Teachers</Card.Link>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={4}>
                        <Card className="mb-3">
                            <Card.Body>
                                <Card.Title>Room Availability</Card.Title>
                                <Card.Text>
                                    Check and manage classroom schedules.
                                </Card.Text>
                                <Card.Link href="/classrooms">View Rooms</Card.Link>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </Box>
        </Container>
    );
};

export default Dashboard;
