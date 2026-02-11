const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');

const enroll = require('../controllers/enrollmentController');

// Student enrolls
router.post('/',
  auth,
  authorize('student'),
  enroll.enroll
);

// Student views own enrollments
router.get('/my',
  auth,
  authorize('student'),
  enroll.myEnrollments
);

// Instructor views enrollments for their courses
router.get('/instructor/mine',
  auth,
  authorize('instructor'),
  enroll.instructorEnrollments
);

// Instructor sets grade for an enrollment
router.patch('/:id/grade',
  auth,
  authorize('instructor'),
  enroll.setGrade
);

module.exports = router;
