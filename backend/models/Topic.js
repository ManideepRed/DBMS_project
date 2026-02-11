const mongoose = require('mongoose');

const TopicSchema = new mongoose.Schema({

  name: {
    type: String,
    required: true
  },

  description: String

}, { timestamps: true });

module.exports = mongoose.model('Topic', TopicSchema);
