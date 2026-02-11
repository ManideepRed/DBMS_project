const mongoose = require('mongoose');

const EvaluationSchema = new mongoose.Schema({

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

  type: {
    type: String,
    enum: ['quiz','assignment','exam'],
    required: true
  },

  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },

  maxScore: {
    type: Number,
    default: 100,
    min: 1,
    max: 100
  },

  evaluatedAt: {
    type: Date,
    default: Date.now
  }

}, { timestamps: true });

// Grade : A(90+), B(80-89), C(70-79), D(60-69), E(50-59), F(>50)
EvaluationSchema.methods.gradeLetter = function () {
  const pct = this.maxScore > 0 ? (this.score / this.maxScore) * 100 : 0;
  if (pct >= 90) return 'A';
  if (pct >= 80) return 'B';
  if (pct >= 70) return 'C';
  if (pct >= 60) return 'D';
  if (pct >= 50) return 'E';
  return 'F';
};

module.exports = mongoose.model('Evaluation', EvaluationSchema);
