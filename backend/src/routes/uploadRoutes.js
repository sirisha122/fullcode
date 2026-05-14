const express = require('express');
const router = express.Router();
const multer = require('multer');
const uploadController = require('../controllers/uploadController');

const upload = multer({ dest: 'uploads/' });

router.post('/teachers', upload.single('file'), uploadController.uploadTeachers);
router.post('/subjects', upload.single('file'), uploadController.uploadSubjects);
router.post('/venues', upload.single('file'), uploadController.uploadVenues);

module.exports = router;
