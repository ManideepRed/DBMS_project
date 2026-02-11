const mongoose = require('mongoose');

const ProgramSchema = new mongoose.Schema({

  name: {
    type: String,
    required: true
  },

  type: {
    type: String // certificate, diploma, degree
  },

  description: String

}, { timestamps: true });

module.exports = mongoose.model('Program', ProgramSchema);
