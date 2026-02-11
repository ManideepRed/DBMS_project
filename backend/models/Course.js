const mongoose = require('mongoose');

const CourseSchema = new mongoose.Schema({

  title: {
    type: String,
    required: true
  },

  description: String,

  skillLevel: {
    type: String,
    enum: ['beginner','intermediate','advanced'],
    default: 'beginner'
  },

  durationWeeks: Number,

  // Instructors (assigned by admin; one course can have many instructors)
  instructors: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],

  // Partner university (assigned by admin)
  university: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'University'
  },

  // Reference textbook (assigned by admin; every course must have one)
  textbook: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Textbook',
    required: true
  },

  // Program (one-to-many)
  program: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Program'
  },

  // Topic (each course has exactly one topic; assigned by admin)
  topic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Topic'
  }

}, { timestamps: true });

module.exports = mongoose.model('Course', CourseSchema);
