const mongoose = require('mongoose');

const classroomSchema = new mongoose.Schema({
    roomNumber: { type: String, required: true, unique: true },
    capacity: { type: Number, required: true },
    seatCount: { type: Number }, // Administrative seat count
    equipmentTags: [{ type: String }], // e.g., ['Projector', 'Chemical Sink', 'High-end GPUs']
    type: { 
        type: String, 
        required: true,
        enum: ['Theory', 'Physics Lab', 'Bio Lab', 'Chemistry Lab', 'Computer Center', 'General Lab'], 
        default: 'Theory' 
    },
    isUnderMaintenance: { type: Boolean, default: false },
    building: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Classroom', classroomSchema);
