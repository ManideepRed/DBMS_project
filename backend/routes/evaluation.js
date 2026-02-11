const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');

const evalCtrl = require('../controllers/evaluationController');

// Instructor adds evaluation
router.post('/',
  auth,
  authorize('instructor','systemAdmin'),
  evalCtrl.addEvaluation
);

// Student views own marks
router.get('/my',
  auth,
  authorize('student'),
  evalCtrl.myEvaluations
);

module.exports = router;
