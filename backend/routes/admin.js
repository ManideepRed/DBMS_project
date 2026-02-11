const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const admin = require('../controllers/adminController');

// Only systemAdmin can access
router.patch('/approve-instructor/:id',
  auth,
  authorize('systemAdmin'),
  admin.approveInstructor
);

router.patch('/make-admin/:id',
  auth,
  authorize('systemAdmin'),
  admin.makeAdmin
);

router.patch('/make-analyst/:id',
  auth,
  authorize('systemAdmin'),
  admin.makeAnalyst
);

router.patch('/remove-privilege/:id',
  auth,
  authorize('systemAdmin'),
  admin.removePrivilege
);

const User = require('../models/User');

// GET all users
router.get('/users',
  auth,
  authorize('systemAdmin'),
  async (req, res) => {
    const users = await User.find().select('-password');
    res.json(users);
  }
);

// GET approved instructors (for course assignment)
router.get('/approved-instructors',
  auth,
  authorize('systemAdmin'),
  admin.approvedInstructors
);

// GET universities (shared list for all admins)
router.get('/universities',
  auth,
  authorize('systemAdmin'),
  admin.getUniversities
);

// POST add university
router.post('/universities',
  auth,
  authorize('systemAdmin'),
  admin.addUniversity
);

// GET textbooks (for course assignment)
router.get('/textbooks',
  auth,
  authorize('systemAdmin'),
  admin.getTextbooks
);

// POST add textbook
router.post('/textbooks',
  auth,
  authorize('systemAdmin'),
  admin.addTextbook
);

// GET topics (for course assignment)
router.get('/topics',
  auth,
  authorize('systemAdmin'),
  admin.getTopics
);

// POST add topic
router.post('/topics',
  auth,
  authorize('systemAdmin'),
  admin.addTopic
);

// GET programs (for course assignment)
router.get('/programs',
  auth,
  authorize('systemAdmin'),
  admin.getPrograms
);

// POST add program
router.post('/programs',
  auth,
  authorize('systemAdmin'),
  admin.addProgram
);

module.exports = router;
