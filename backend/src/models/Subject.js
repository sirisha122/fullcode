const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true },
    department: { type: String, required: true },
    semester: { type: Number, required: true },
    requiresLab: { type: Boolean, default: false },
    duration: { type: Number, default: 1 }, // in hours
    requiredVenueType: { 
        type: String, 
        enum: ['Theory', 'Physics Lab', 'Bio Lab', 'Chemistry Lab', 'Computer Center', 'General Lab'],
        default: 'Theory'
    }
}, { timestamps: true });

module.exports = mongoose.model('Subject', subjectSchema);
