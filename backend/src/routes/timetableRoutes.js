const express = require('express');
const router = express.Router();
const timetableController = require('../controllers/timetableController');

router.get('/', timetableController.getAllTimetableEntries);
router.post('/generate', timetableController.generateTimetable);
router.get('/section/:section', timetableController.getTimetableBySection);
router.delete('/:id', timetableController.deleteTimetableEntry);

module.exports = router;
