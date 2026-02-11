const Evaluation = require('../models/Evaluation');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

// Instructor adds evaluation
exports.addEvaluation = async (req, res) => {
  try {
    const { student, course } = req.body;

    const foundCourse = await Course.findById(course);
    if (!foundCourse)
      return res.status(404).json({ msg: "Course not found" });

    // Instructor ownership check (user must be one of the course instructors)
    const instructorIds = foundCourse.instructors.map(id => 
      typeof id === 'object' ? id._id.toString() : id.toString()
    );
    if (!instructorIds.includes(req.user.id)) {
      return res.status(403).json({
        msg: "You can only grade courses you are assigned to"
      });
    }

    // Check enrollment
    const enrolled = await Enrollment.findOne({
      student,
      course
    });

    if (!enrolled) {
      return res.status(400).json({
        msg: "Student is not enrolled in this course"
      });
    }

    const evalData = await Evaluation.create(req.body);
    res.json(evalData);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};



// Student views own evaluations (includes evaluatedAt and letter grade)
exports.myEvaluations = async (req, res) => {
  const data = await Evaluation.find({ student: req.user.id })
    .populate('course','title')
    .sort({ evaluatedAt: -1 });

  const result = data.map((d) => {
    const obj = d.toObject();
    obj.gradeLetter = d.gradeLetter ? d.gradeLetter() : null;
    return obj;
  });

  res.json(result);
};
