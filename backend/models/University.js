const mongoose = require('mongoose');

const UniversitySchema = new mongoose.Schema({

  name: {
    type: String,
    required: true
  },

  country: String,

  website: String

}, { timestamps: true });

module.exports = mongoose.model('University', UniversitySchema);
