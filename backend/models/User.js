const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({

  name: {
    type: String,
    required: true
  },

  email: {
    type: String,
    required: true,
    unique: true
  },

  password: {
    type: String,
    required: true
  },

  dob: String,
  country: String,
  contact: String,
  department: String,

  profileCompleted:{
    type:Boolean,
    default:false
  },

  role: {
    type: String,
    enum: [
      'student',
      'pendingInstructor',
      'instructor',
      'dataAnalyst',
      'systemAdmin'
    ],
    default: 'student'
  }

}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
