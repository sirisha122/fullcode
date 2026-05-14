const csv = require('csv-parser');
const fs = require('fs');
const Teacher = require('../models/Teacher');
const Subject = require('../models/Subject');
const Classroom = require('../models/Classroom');

// Helper to parse CSV
const parseCSV = (filePath, headers) => {
    return new Promise((resolve, reject) => {
        const results = [];
        const errors = [];
        let rowCount = 0;

        fs.createReadStream(filePath)
            .pipe(csv({ mapHeaders: ({ header }) => header.trim().replace(/^\ufeff/, '') }))
            .on('headers', (receivedHeaders) => {
                const cleanHeaders = receivedHeaders.map(h => h.trim().replace(/^\ufeff/, ''));
                const missingHeaders = headers.filter(h => !cleanHeaders.includes(h));
                if (missingHeaders.length > 0) {
                    reject(`Missing required headers: ${missingHeaders.join(', ')}. Found: ${cleanHeaders.join(', ')}`);
                }
            })
            .on('data', (data) => {
                rowCount++;
                // Basic validation: Check if mandatory fields are present
                const emptyFields = headers.filter(h => !data[h] || data[h].trim() === '');
                if (emptyFields.length > 0) {
                    errors.push({ row: rowCount, message: `Empty mandatory fields: ${emptyFields.join(', ')}` });
                } else {
                    results.push(data);
                }
            })
            .on('end', () => {
                resolve({ results, errors });
            })
            .on('error', (error) => reject(error.message));
    });
};

// Upload Teachers
exports.uploadTeachers = async (req, res) => {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    try {
        const { results, errors } = await parseCSV(req.file.path, ['name', 'email', 'department', 'designation']);
        
        const summary = { imported: 0, skipped: 0, errors };
        
        for (const data of results) {
            // De-duplication check (by email)
            const existing = await Teacher.findOne({ email: data.email });
            if (existing) {
                // For simplicity, we skip duplicates here. Overwrite logic can be added if needed.
                summary.skipped++;
                continue;
            }
            await new Teacher(data).save();
            summary.imported++;
        }

        fs.unlinkSync(req.file.path); // Clean up
        res.status(200).json({ message: `Imported ${summary.imported} teachers.`, summary });
    } catch (error) {
        if (req.file) fs.unlinkSync(req.file.path);
        res.status(400).json({ message: typeof error === 'string' ? error : error.message || 'Unknown upload error' });
    }
};

// Upload Subjects
exports.uploadSubjects = async (req, res) => {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    try {
        const requiredHeaders = ['name', 'code', 'department', 'semester'];
        const { results, errors } = await parseCSV(req.file.path, requiredHeaders);
        
        const summary = { imported: 0, skipped: 0, errors };
        
        for (const data of results) {
            const existing = await Subject.findOne({ code: data.code });
            if (existing) {
                summary.skipped++;
                continue;
            }
            // Map Boolean and Number fields
            const payload = {
                ...data,
                requiresLab: data.requiresLab?.toLowerCase() === 'true',
                duration: parseInt(data.duration) || 1,
                semester: parseInt(data.semester)
            };
            await new Subject(payload).save();
            summary.imported++;
        }

        fs.unlinkSync(req.file.path);
        res.status(200).json({ message: `Imported ${summary.imported} subjects.`, summary });
    } catch (error) {
        if (req.file) fs.unlinkSync(req.file.path);
        res.status(400).json({ message: typeof error === 'string' ? error : error.message || 'Unknown upload error' });
    }
};

// Upload Venues (Classrooms)
exports.uploadVenues = async (req, res) => {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    try {
        const requiredHeaders = ['roomNumber', 'capacity', 'type'];
        const { results, errors } = await parseCSV(req.file.path, requiredHeaders);
        
        const summary = { imported: 0, skipped: 0, errors };
        
        for (const data of results) {
            const existing = await Classroom.findOne({ roomNumber: data.roomNumber });
            if (existing) {
                summary.skipped++;
                continue;
            }
            const payload = {
                ...data,
                capacity: parseInt(data.capacity),
                seatCount: parseInt(data.seatCount) || parseInt(data.capacity),
                isUnderMaintenance: data.isUnderMaintenance?.toLowerCase() === 'true',
                equipmentTags: data.equipmentTags ? data.equipmentTags.split(',').map(t => t.trim()) : []
            };
            await new Classroom(payload).save();
            summary.imported++;
        }

        fs.unlinkSync(req.file.path);
        res.status(200).json({ message: `Imported ${summary.imported} venues.`, summary });
    } catch (error) {
        if (req.file) fs.unlinkSync(req.file.path);
        res.status(400).json({ message: typeof error === 'string' ? error : error.message || 'Unknown upload error' });
    }
};
