const mongoose = require('mongoose');

const MaterialSchema = new mongoose.Schema({

  title: {
    type: String,
    required: true
  },

  link: {
    type: String,
    required: true
  },

  fileType: {
    type: String,
    required: true,
    enum: ['pdf', 'video', 'document', 'slides', 'other']
  },

  // Resources relation: Material belongs to a Course
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  }

}, { timestamps: true });

module.exports = mongoose.model('Material', MaterialSchema);
