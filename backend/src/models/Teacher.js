const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'faculty'], default: 'faculty' },
    department: { type: String },
    designation: { type: String },
    experience: { type: Number, default: 0 },
    preferredSubjects: [{
        subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
        subjectName: { type: String },
        timesTaught: { type: Number, default: 0 },
        nptelCertificate: { type: Boolean, default: false }
    }],
    subjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subject' }],
    maxHoursPerDay: { type: Number, default: 6 },
    firstHourAssigned: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Teacher', teacherSchema);
