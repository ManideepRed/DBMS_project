const Course = require('../models/Course');
require('../models/Topic');   // Register for populate
require('../models/Program'); // Register for populate

// CREATE COURSE (admin only; body must include instructors, university, textbook, and course attributes)
exports.createCourse = async (req, res) => {
  try {
    const { title, description, skillLevel, durationWeeks, instructors, university, textbook, topic, program } = req.body;
    if (!title || !instructors || !Array.isArray(instructors) || instructors.length === 0 || !university || !textbook || !topic) {
      return res.status(400).json({ error: 'Title, at least one instructor, university, textbook, and topic are required' });
    }
    const course = await Course.create({
      title,
      description,
      skillLevel,
      durationWeeks,
      instructors: Array.isArray(instructors) ? instructors : [instructors],
      university,
      textbook,
      topic,
      program: program || undefined
    });
    res.json(course);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET ALL COURSES
exports.getCourses = async (req, res) => {
  const courses = await Course.find()
    .populate('instructors', 'name email')
    .populate('university', 'name country')
    .populate('textbook', 'bookName')
    .populate('topic', 'name description')
    .populate('program', 'name type description');

  res.json(courses);
};

// GET SINGLE COURSE
exports.getCourse = async (req, res) => {
  const course = await Course.findById(req.params.id)
    .populate('instructors', 'name email')
    .populate('university', 'name country website')
    .populate('textbook', 'bookName')
    .populate('program', 'name type description')
    .populate('topic', 'name description');

  if (!course)
    return res.status(404).json({ msg: 'Not found' });

  res.json(course);
};

exports.updateCourse = async (req, res) => {
  // Instructors can update limited fields; admins can update everything
  const updates = { ...req.body };

  if (req.user?.role === 'instructor') {
    // prevent instructors from changing assignments/partners
    delete updates.instructors;
    delete updates.university;
    delete updates.textbook;
    delete updates.program;
    delete updates.topic;
  }

  const c = await Course.findByIdAndUpdate(req.params.id, updates, { new: true })
    .populate('instructors', 'name email')
    .populate('university', 'name country')
    .populate('textbook', 'bookName')
    .populate('topic', 'name description')
    .populate('program', 'name type description');

  if (!c) return res.status(404).json({ msg: 'Not found' });
  res.json(c);
};

// GET courses assigned to the logged-in instructor
exports.myCourses = async (req, res) => {
  const courses = await Course.find({ instructors: req.user.id })
    .populate('instructors', 'name email')
    .populate('university', 'name country')
    .populate('textbook', 'bookName')
    .populate('topic', 'name description')
    .populate('program', 'name type description');
  res.json(courses);
};

// DELETE COURSE (admin only)
exports.deleteCourse = async (req, res) => {
  const deleted = await Course.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ msg: 'Not found' });
  res.json({ msg: 'Course deleted' });
};

