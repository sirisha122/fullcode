const mongoose = require('mongoose');

const timetableSchema = new mongoose.Schema({
    day: { 
        type: String, 
        enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], 
        required: true 
    },
    startTime: { type: String, required: true }, // Format: HH:MM
    endTime: { type: String, required: true },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
    classroom: { type: mongoose.Schema.Types.ObjectId, ref: 'Classroom', required: true },
    section: { type: String, required: true }, // e.g., 'A', 'B', 'CS-1'
    semester: { type: Number, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Timetable', timetableSchema);
