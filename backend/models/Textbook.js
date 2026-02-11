const mongoose = require('mongoose');

const TextbookSchema = new mongoose.Schema({

  bookName: {
    type: String,
    required: true
  }

}, { timestamps: true });

module.exports = mongoose.model('Textbook', TextbookSchema);
