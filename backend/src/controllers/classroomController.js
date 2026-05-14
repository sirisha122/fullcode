const Classroom = require('../models/Classroom');

// Get all classrooms
exports.getAllClassrooms = async (req, res) => {
    try {
        const classrooms = await Classroom.find();
        res.status(200).json(classrooms);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create a new classroom
exports.createClassroom = async (req, res) => {
    const classroom = new Classroom(req.body);
    try {
        const newClassroom = await classroom.save();
        res.status(201).json(newClassroom);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Update a classroom
exports.updateClassroom = async (req, res) => {
    try {
        const updatedClassroom = await Classroom.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.status(200).json(updatedClassroom);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Delete a classroom
exports.deleteClassroom = async (req, res) => {
    try {
        await Classroom.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Classroom deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
