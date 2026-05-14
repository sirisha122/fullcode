const mongoose = require('mongoose');
const Teacher = require('./models/Teacher');
const Subject = require('./models/Subject');
const Classroom = require('./models/Classroom');
require('dotenv').config({ path: '../.env' });

const dummyTeachers = [
    { name: 'Dr. John Smith', email: 'john.smith@univ.edu', department: 'CSE', designation: 'Professor', password: 'password123' },
    { name: 'Prof. Sarah Johnson', email: 'sarah.j@univ.edu', department: 'Mathematics', designation: 'Associate Professor', password: 'password123' },
    { name: 'Michael Brown', email: 'm.brown@univ.edu', department: 'Physics', designation: 'Assistant Professor', password: 'password123' },
    { name: 'Emily Davis', email: 'e.davis@univ.edu', department: 'Chemistry', designation: 'Lecturer', password: 'password123' },
    { name: 'Dr. Alice Wong', email: 'alice.w@univ.edu', department: 'CSE', designation: 'Professor', password: 'password123' },
    { name: 'Robert Wilson', email: 'r.wilson@univ.edu', department: 'CSE', designation: 'Assistant Professor', password: 'password123' }
];

const dummySubjects = [
    { name: 'Advanced AI Lab', code: 'CS401L', department: 'CSE', semester: 7, requiresLab: true, duration: 3, requiredVenueType: 'Computer Center' },
    { name: 'Quantum Physics Lab', code: 'PH201L', department: 'Physics', semester: 3, requiresLab: true, duration: 2, requiredVenueType: 'Physics Lab' },
    { name: 'Data Structures', code: 'CS101', department: 'CSE', semester: 1, requiresLab: false, duration: 1, requiredVenueType: 'Theory' },
    { name: 'Database Systems', code: 'CS202', department: 'CSE', semester: 3, requiresLab: false, duration: 1, requiredVenueType: 'Theory' },
    { name: 'Discrete Math', code: 'MA101', department: 'Math', semester: 1, requiresLab: false, duration: 1, requiredVenueType: 'Theory' },
    { name: 'Cloud Computing', code: 'CS303', department: 'CSE', semester: 5, requiresLab: false, duration: 1, requiredVenueType: 'Theory' },
    { name: 'Machine Learning', code: 'CS404', department: 'CSE', semester: 7, requiresLab: false, duration: 1, requiredVenueType: 'Theory' },
    { name: 'Compiler Design', code: 'CS305', department: 'CSE', semester: 5, requiresLab: false, duration: 1, requiredVenueType: 'Theory' }
];

const dummyClassrooms = [
    { roomNumber: 'CC-01', capacity: 30, seatCount: 30, type: 'Computer Center', building: 'Tech Block', equipmentTags: ['High-end GPUs'] },
    { roomNumber: 'PL-01', capacity: 25, seatCount: 20, type: 'Physics Lab', building: 'Science Block', equipmentTags: ['Laser kit'] },
    { roomNumber: '101', capacity: 60, type: 'Theory', building: 'Main Block' },
    { roomNumber: '102', capacity: 60, type: 'Theory', building: 'Main Block' },
    { roomNumber: '103', capacity: 60, type: 'Theory', building: 'Main Block' }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/timetable');
        await Teacher.deleteMany({});
        await Subject.deleteMany({});
        await Classroom.deleteMany({});
        await Teacher.insertMany(dummyTeachers);
        await Subject.insertMany(dummySubjects);
        await Classroom.insertMany(dummyClassrooms);
        console.log('Seeded expanded dataset for CSP testing.');
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedDB();
