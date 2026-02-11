const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');

const analytics = require('../controllers/analyticsController');

// overview counts
router.get('/overview',
  auth,
  authorize('dataAnalyst','systemAdmin'),
  analytics.overview
);

// enrollments per course
router.get('/enrollments-per-course',
  auth,
  authorize('dataAnalyst','systemAdmin'),
  analytics.enrollmentsPerCourse
);

// completion stats
router.get('/completion-stats',
  auth,
  authorize('dataAnalyst','systemAdmin'),
  analytics.completionStats
);

// breakdown tables
router.get('/courses-per-university',
  auth,
  authorize('dataAnalyst','systemAdmin'),
  analytics.coursesPerUniversity
);

router.get('/courses-per-instructor',
  auth,
  authorize('dataAnalyst','systemAdmin'),
  analytics.coursesPerInstructor
);

router.get('/students-per-course',
  auth,
  authorize('dataAnalyst','systemAdmin'),
  analytics.studentsPerCourse
);

router.get('/students-by-country',
  auth,
  authorize('dataAnalyst','systemAdmin'),
  analytics.studentsByCountry
);

router.get('/students-by-department',
  auth,
  authorize('dataAnalyst','systemAdmin'),
  analytics.studentsByDepartment
);

router.get('/enrollments-over-time',
  auth,
  authorize('dataAnalyst','systemAdmin'),
  analytics.enrollmentsOverTime
);

router.get('/top-courses-by-enrollments',
  auth,
  authorize('dataAnalyst','systemAdmin'),
  analytics.topCoursesByEnrollments
);

router.get('/avg-grade-per-course',
  auth,
  authorize('dataAnalyst','systemAdmin'),
  analytics.avgGradePerCourse
);

router.get('/grade-distribution',
  auth,
  authorize('dataAnalyst','systemAdmin'),
  analytics.gradeDistribution
);

router.get('/courses-per-textbook',
  auth,
  authorize('dataAnalyst','systemAdmin'),
  analytics.coursesPerTextbook
);

router.get('/materials-per-course',
  auth,
  authorize('dataAnalyst','systemAdmin'),
  analytics.materialsPerCourse
);

router.get('/materials-by-file-type',
  auth,
  authorize('dataAnalyst','systemAdmin'),
  analytics.materialsByFileType
);

module.exports = router;
