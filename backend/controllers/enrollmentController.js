const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');

// Compute skill level 1-10 from average grade (0-100). 10 = highest.
function skillLevelFromGrades(grades) {
  const valid = grades.filter((g) => g != null && Number.isFinite(Number(g)));
  if (valid.length === 0) return null;
  const avg = valid.reduce((s, g) => s + Number(g), 0) / valid.length;
  return Math.min(10, Math.max(1, Math.floor(avg / 10) + 1));
}

// Enroll in course
exports.enroll = async (req, res) => {
  try {
    const enrollment = await Enrollment.create({
      student: req.user.id,
      course: req.body.courseId
    });

    res.json(enrollment);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get my enrollments (includes skill level 1-10 based on grades)
exports.myEnrollments = async (req, res) => {
  const data = await Enrollment.find({ student: req.user.id })
    .populate('course','title description');

  const grades = data.map((e) => e.grade);
  const skillLevel = skillLevelFromGrades(grades);

  res.json({ enrollments: data, skillLevel });
};

// Instructor: view enrollments for courses assigned to me (includes skill level per student)
exports.instructorEnrollments = async (req, res) => {
  try {
    const courses = await Course.find({ instructors: req.user.id }).select('_id');
    const courseIds = courses.map((c) => c._id);
    const enrollments = await Enrollment.find({ course: { $in: courseIds } })
      .populate('course', 'title')
      .populate('student', 'name email dob country contact department')
      .sort({ createdAt: -1 });

    const studentIds = [...new Set(enrollments.map((e) => (typeof e.student === 'object' ? e.student?._id : e.student)?.toString()).filter(Boolean))];
    const skillByStudent = {};
    for (const sid of studentIds) {
      const studentEnrollments = await Enrollment.find({ student: sid }).select('grade');
      const grades = studentEnrollments.map((e) => e.grade);
      skillByStudent[sid] = skillLevelFromGrades(grades);
    }

    const result = enrollments.map((e) => {
      const obj = e.toObject();
      const sid = (typeof e.student === 'object' ? e.student?._id : e.student)?.toString();
      obj.skillLevel = sid ? skillByStudent[sid] : null;
      return obj;
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Instructor: grade a student (0-100) for an enrollment in my course
exports.setGrade = async (req, res) => {
  try {
    const { id } = req.params;
    const { grade } = req.body;

    const enrollment = await Enrollment.findById(id);
    if (!enrollment) return res.status(404).json({ msg: 'Enrollment not found' });

    const course = await Course.findById(enrollment.course).select('instructors');
    if (!course) return res.status(404).json({ msg: 'Course not found' });

    const instructorIds = (course.instructors || []).map((x) =>
      typeof x === 'object' ? x._id.toString() : x.toString()
    );
    if (!instructorIds.includes(req.user.id)) {
      return res.status(403).json({ msg: 'You can only grade students in your own courses' });
    }

    // allow null to clear grade
    if (grade === null || grade === undefined || grade === '') {
      enrollment.grade = null;
      enrollment.gradedAt = null;
    } else {
      const num = Number(grade);
      if (!Number.isFinite(num)) return res.status(400).json({ msg: 'Grade must be a number' });
      if (num < 0 || num > 100) return res.status(400).json({ msg: 'Grade must be between 0 and 100' });
      enrollment.grade = num;
      enrollment.gradedAt = new Date();
    }

    await enrollment.save();

    const populated = await Enrollment.findById(enrollment._id)
      .populate('course', 'title')
      .populate('student', 'name email dob country contact department');

    res.json(populated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
