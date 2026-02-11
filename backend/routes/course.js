const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');

const course = require('../controllers/courseController');

// Create course (admin only; instructor & university assigned by admin)
router.post('/',
  auth,
  authorize('systemAdmin'),
  course.createCourse
);

// View all courses (public)
router.get('/', course.getCourses);

// Instructor: courses assigned to me (must be before /:id)
router.get('/instructor/mine', auth, authorize('instructor'), course.myCourses);

// View single course
router.get('/:id', course.getCourse);

router.patch("/:id", auth, authorize("instructor", "systemAdmin"), course.updateCourse);

// Delete course (admin only)
router.delete("/:id", auth, authorize("systemAdmin"), course.deleteCourse);

module.exports = router;
