const Enrollment = require('../models/Enrollment');
const User = require('../models/User');
const Course = require('../models/Course');
const University = require('../models/University');
const Textbook = require('../models/Textbook');
const Material = require('../models/Material');

// Enrollments per course
exports.enrollmentsPerCourse = async (req, res) => {
  const data = await Enrollment.aggregate([
    {
      $group: {
        _id: "$course",
        totalEnrollments: { $sum: 1 }
      }
    }
  ]);

  res.json(data);
};

// Course completion stats
exports.completionStats = async (req, res) => {
  const data = await Enrollment.aggregate([
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 }
      }
    }
  ]);

  res.json(data);
};

// High-level counts for overview dashboard
exports.overview = async (req, res) => {
  try {
    const [students, courses, universities, instructors, textbooks, materials] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      Course.countDocuments({}),
      University.countDocuments({}),
      User.countDocuments({ role: 'instructor' }),
      Textbook.countDocuments({}),
      Material.countDocuments({}),
    ]);

    res.json({
      students,
      instructors,
      courses,
      universities,
      textbooks,
      materials,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Courses per university (with university details)
exports.coursesPerUniversity = async (req, res) => {
  try {
    const data = await Course.aggregate([
      { $group: { _id: "$university", courses: { $sum: 1 } } },
      {
        $lookup: {
          from: "universities",
          localField: "_id",
          foreignField: "_id",
          as: "university",
        },
      },
      { $unwind: { path: "$university", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          universityId: "$_id",
          universityName: "$university.name",
          country: "$university.country",
          courses: 1,
        },
      },
      { $sort: { courses: -1, universityName: 1 } },
    ]);

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Courses per instructor (with instructor details)
exports.coursesPerInstructor = async (req, res) => {
  try {
    const data = await Course.aggregate([
      { $unwind: "$instructors" },
      { $group: { _id: "$instructors", courses: { $sum: 1 } } },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "instructor",
        },
      },
      { $unwind: { path: "$instructor", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          instructorId: "$_id",
          name: "$instructor.name",
          email: "$instructor.email",
          courses: 1,
        },
      },
      { $sort: { courses: -1, name: 1 } },
    ]);

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Students per course (with course details)
exports.studentsPerCourse = async (req, res) => {
  try {
    const data = await Enrollment.aggregate([
      { $group: { _id: "$course", students: { $sum: 1 } } },
      {
        $lookup: {
          from: "courses",
          localField: "_id",
          foreignField: "_id",
          as: "course",
        },
      },
      { $unwind: { path: "$course", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          courseId: "$_id",
          title: "$course.title",
          students: 1,
        },
      },
      { $sort: { students: -1, title: 1 } },
    ]);

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Student demographics: students by country
exports.studentsByCountry = async (req, res) => {
  try {
    const data = await User.aggregate([
      { $match: { role: 'student' } },
      {
        $group: {
          _id: { $ifNull: ["$country", "Unknown"] },
          students: { $sum: 1 },
        },
      },
      { $project: { _id: 0, country: "$_id", students: 1 } },
      { $sort: { students: -1, country: 1 } },
    ]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Student demographics: students by department
exports.studentsByDepartment = async (req, res) => {
  try {
    const data = await User.aggregate([
      { $match: { role: 'student' } },
      {
        $group: {
          _id: { $ifNull: ["$department", "Unknown"] },
          students: { $sum: 1 },
        },
      },
      { $project: { _id: 0, department: "$_id", students: 1 } },
      { $sort: { students: -1, department: 1 } },
    ]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Enrollments over time (daily)
exports.enrollmentsOverTime = async (req, res) => {
  try {
    const data = await Enrollment.aggregate([
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          enrollments: { $sum: 1 },
        },
      },
      { $project: { _id: 0, date: "$_id", enrollments: 1 } },
      { $sort: { date: 1 } },
    ]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Top courses by enrollments (top 10)
exports.topCoursesByEnrollments = async (req, res) => {
  try {
    const data = await Enrollment.aggregate([
      { $group: { _id: "$course", students: { $sum: 1 } } },
      { $sort: { students: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "courses",
          localField: "_id",
          foreignField: "_id",
          as: "course",
        },
      },
      { $unwind: { path: "$course", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          courseId: "$_id",
          title: "$course.title",
          students: 1,
        },
      },
    ]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Performance: average grade per course (only where grade is set)
exports.avgGradePerCourse = async (req, res) => {
  try {
    const data = await Enrollment.aggregate([
      { $match: { grade: { $ne: null } } },
      {
        $group: {
          _id: "$course",
          avgGrade: { $avg: "$grade" },
          gradedCount: { $sum: 1 },
        },
      },
      { $sort: { avgGrade: -1 } },
      {
        $lookup: {
          from: "courses",
          localField: "_id",
          foreignField: "_id",
          as: "course",
        },
      },
      { $unwind: { path: "$course", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          courseId: "$_id",
          title: "$course.title",
          avgGrade: { $round: ["$avgGrade", 2] },
          gradedCount: 1,
        },
      },
    ]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Courses per textbook
exports.coursesPerTextbook = async (req, res) => {
  try {
    const data = await Course.aggregate([
      { $match: { textbook: { $exists: true, $ne: null } } },
      { $group: { _id: "$textbook", courses: { $sum: 1 } } },
      {
        $lookup: {
          from: "textbooks",
          localField: "_id",
          foreignField: "_id",
          as: "textbook",
        },
      },
      { $unwind: { path: "$textbook", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          textbookId: "$_id",
          bookName: "$textbook.bookName",
          courses: 1,
        },
      },
      { $sort: { courses: -1, bookName: 1 } },
    ]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Materials per course
exports.materialsPerCourse = async (req, res) => {
  try {
    const data = await Material.aggregate([
      { $group: { _id: "$course", materials: { $sum: 1 } } },
      {
        $lookup: {
          from: "courses",
          localField: "_id",
          foreignField: "_id",
          as: "course",
        },
      },
      { $unwind: { path: "$course", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          courseId: "$_id",
          title: "$course.title",
          materials: 1,
        },
      },
      { $sort: { materials: -1, title: 1 } },
    ]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Materials by file type
exports.materialsByFileType = async (req, res) => {
  try {
    const data = await Material.aggregate([
      { $group: { _id: "$fileType", count: { $sum: 1 } } },
      { $project: { _id: 0, fileType: "$_id", count: 1 } },
      { $sort: { count: -1, fileType: 1 } },
    ]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Performance: grade distribution buckets across all enrollments
exports.gradeDistribution = async (req, res) => {
  try {
    const data = await Enrollment.aggregate([
      { $match: { grade: { $ne: null } } },
      {
        $bucket: {
          groupBy: "$grade",
          boundaries: [0, 50, 60, 70, 80, 90, 101],
          default: "Other",
          output: { count: { $sum: 1 } },
        },
      },
      {
        $project: {
          _id: 0,
          bucket: "$_id",
          count: 1,
        },
      },
    ]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
