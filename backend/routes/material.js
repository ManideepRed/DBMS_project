const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');

const material = require('../controllers/materialController');

// GET materials for a course (public; ?course=courseId)
router.get('/', material.getMaterials);

// ADD material (instructor only; must be assigned to course)
router.post('/',
  auth,
  authorize('instructor'),
  material.addMaterial
);

// UPDATE material (instructor only)
router.patch('/:id',
  auth,
  authorize('instructor'),
  material.updateMaterial
);

// DELETE material (instructor only)
router.delete('/:id',
  auth,
  authorize('instructor'),
  material.deleteMaterial
);

module.exports = router;
