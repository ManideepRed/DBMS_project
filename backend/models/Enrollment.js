const mongoose = require('mongoose');

const EnrollmentSchema = new mongoose.Schema({

  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },

  enrolledAt: {
    type: Date,
    default: Date.now
  },

  status: {
    type: String,
    enum: ['active','completed','dropped'],
    default: 'active'
  },

  grade: {
    type: Number,
    min: 0,
    max: 100,
    default: null
  },

  gradedAt: {
    type: Date,
    default: null
  }

}, { timestamps: true });

EnrollmentSchema.index(
  { student: 1, course: 1 },
  { unique: true }
);

module.exports = mongoose.model('Enrollment', EnrollmentSchema);
