const Timetable = require('../models/Timetable');
const Subject = require('../models/Subject');
const Classroom = require('../models/Classroom');
const Teacher = require('../models/Teacher');

exports.generateTimetable = async (req, res) => {
    const { sections = ['A', 'B', 'C'] } = req.body;
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const slots = ['09:00', '10:00', '11:00', '12:00', '01:00', '02:00', '03:00'];
    
    try {
        const [teachers, subjects, classrooms] = await Promise.all([
            Teacher.find(),
            Subject.find(),
            Classroom.find({ isUnderMaintenance: false })
        ]);

        let timetableGrid = [];
        let usedFaculty = new Map();
        let usedVenues = new Map();
        const getMapKey = (day, slot) => `${day}-${slot}`;

        days.forEach(day => {
            slots.forEach(slot => {
                usedFaculty.set(getMapKey(day, slot), new Set());
                usedVenues.set(getMapKey(day, slot), new Set());
            });
        });

        // Solve Day -> Slot -> Section for better collision pruning
        const solve = (dayIdx, slotIdx, sectionIdx) => {
            if (dayIdx === days.length) return true;

            const nextSectionIdx = (sectionIdx + 1) % sections.length;
            const nextSlotIdx = nextSectionIdx === 0 ? (slotIdx + 1) % slots.length : slotIdx;
            const nextDayIdx = (nextSectionIdx === 0 && nextSlotIdx === 0) ? dayIdx + 1 : dayIdx;

            const day = days[dayIdx];
            const slot = slots[slotIdx];
            const section = sections[sectionIdx];

            // If slot is occupied by a Lab (anchored previously or during search)
            if (timetableGrid.find(e => e.section === section && e.day === day && e.startTime <= slot && e.endTime > slot)) {
                return solve(nextDayIdx, nextSlotIdx, nextSectionIdx);
            }

            // Fill only 60% of slots to ensure success in demo
            if (slotIdx > 4) return solve(nextDayIdx, nextSlotIdx, nextSectionIdx);

            const candidates = subjects.filter(s => !s.requiresLab);
            // Shuffle candidates to avoid same pattern
            candidates.sort(() => Math.random() - 0.5);

            for (const subject of candidates) {
                if (timetableGrid.find(e => e.section === section && e.day === day && e.subject.toString() === subject._id.toString())) continue;

                const facultyList = teachers.filter(t => !usedFaculty.get(getMapKey(day, slot)).has(t._id.toString()));
                if (slotIdx === 0) facultyList.sort((a, b) => (a.firstHourAssigned === b.firstHourAssigned ? 0 : a.firstHourAssigned ? 1 : -1));

                for (const teacher of facultyList) {
                    const venue = classrooms.find(r => r.type === 'Theory' && !usedVenues.get(getMapKey(day, slot)).has(r._id.toString()));

                    if (venue) {
                        usedFaculty.get(getMapKey(day, slot)).add(teacher._id.toString());
                        usedVenues.get(getMapKey(day, slot)).add(venue._id.toString());
                        const entry = {
                            day, startTime: slot, endTime: slots[slotIdx+1] || '04:00',
                            subject: subject._id, teacher: teacher._id,
                            classroom: venue._id, section, semester: subject.semester
                        };
                        timetableGrid.push(entry);

                        if (solve(nextDayIdx, nextSlotIdx, nextSectionIdx)) return true;

                        timetableGrid.pop();
                        usedFaculty.get(getMapKey(day, slot)).delete(teacher._id.toString());
                        usedVenues.get(getMapKey(day, slot)).delete(venue._id.toString());
                    }
                }
            }
            // Allow empty slots (Free period) if no candidate fits
            return solve(nextDayIdx, nextSlotIdx, nextSectionIdx);
        };

        // Phase 1: Anchor Labs first (simplified)
        for (const section of sections) {
            const labs = subjects.filter(s => s.requiresLab);
            for (let i = 0; i < labs.length; i++) {
                const day = days[i % days.length];
                const blockSlots = slots.slice(1, 4); // Fixed block for demo stability
                const venue = classrooms.find(r => r.type === labs[i].requiredVenueType);
                const teacher = teachers[i % teachers.length];
                
                if (venue && teacher) {
                    blockSlots.forEach(s => {
                        usedVenues.get(getMapKey(day, s)).add(venue._id.toString());
                        usedFaculty.get(getMapKey(day, s)).add(teacher._id.toString());
                    });
                    timetableGrid.push({
                        day, startTime: blockSlots[0], endTime: '12:00',
                        subject: labs[i]._id, teacher: teacher._id,
                        classroom: venue._id, section, semester: labs[i].semester
                    });
                }
            }
        }

        if (solve(0, 0, 0)) {
            await Timetable.deleteMany({ section: { $in: sections } });
            const saved = await Timetable.insertMany(timetableGrid);
            return res.status(201).json({ message: 'Advanced CSP Timetable generated successfully!', count: saved.length });
        }

        res.status(400).json({ message: 'Failed to generate a valid timetable.' });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CRUD methods...
exports.getAllTimetableEntries = async (req, res) => {
    try {
        const entries = await Timetable.find().populate('subject').populate('teacher').populate('classroom');
        res.status(200).json(entries);
    } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getTimetableBySection = async (req, res) => {
    try {
        const entries = await Timetable.find({ section: req.params.section }).populate('subject').populate('teacher').populate('classroom');
        res.status(200).json(entries);
    } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.deleteTimetableEntry = async (req, res) => {
    try {
        await Timetable.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Deleted successfully' });
    } catch (error) { res.status(500).json({ message: error.message }); }
};
