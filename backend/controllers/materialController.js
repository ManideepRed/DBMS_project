const Material = require('../models/Material');
const Course = require('../models/Course');

// Ensure instructor is assigned to the course
const ensureInstructorOfCourse = async (courseId, userId) => {
  const course = await Course.findById(courseId);
  if (!course) return null;
  const isInstructor = course.instructors.some(
    (id) => id.toString() === userId.toString()
  );
  return isInstructor ? course : null;
};

// GET materials for a course (?course=courseId)
exports.getMaterials = async (req, res) => {
  const { course } = req.query;
  if (!course)
    return res.status(400).json({ msg: 'Query param "course" (courseId) is required' });
  const materials = await Material.find({ course }).sort({ createdAt: -1 });
  res.json(materials);
};

// ADD material (instructor only; must be assigned to the course)
exports.addMaterial = async (req, res) => {
  const { course: courseId, title, link, fileType } = req.body;

  const course = await ensureInstructorOfCourse(courseId, req.user.id);
  if (!course)
    return res.status(403).json({ msg: 'Forbidden: not assigned to this course' });

  if (!courseId || !title || !link || !fileType)
    return res.status(400).json({ msg: 'course, title, link, and fileType are required' });

  const material = await Material.create({
    title,
    link,
    fileType,
    course: courseId
  });
  res.status(201).json(material);
};

// UPDATE material (instructor only; must be assigned to the course)
exports.updateMaterial = async (req, res) => {
  const material = await Material.findById(req.params.id);
  if (!material)
    return res.status(404).json({ msg: 'Material not found' });

  const course = await ensureInstructorOfCourse(material.course.toString(), req.user.id);
  if (!course)
    return res.status(403).json({ msg: 'Forbidden: not assigned to this course' });

  const { title, link, fileType } = req.body;
  if (title) material.title = title;
  if (link) material.link = link;
  if (fileType) material.fileType = fileType;
  await material.save();

  res.json(material);
};

// DELETE material (instructor only; must be assigned to the course)
exports.deleteMaterial = async (req, res) => {
  const material = await Material.findById(req.params.id);
  if (!material)
    return res.status(404).json({ msg: 'Material not found' });

  const course = await ensureInstructorOfCourse(material.course.toString(), req.user.id);
  if (!course)
    return res.status(403).json({ msg: 'Forbidden: not assigned to this course' });

  await Material.findByIdAndDelete(req.params.id);
  res.json({ msg: 'Material deleted' });
};
