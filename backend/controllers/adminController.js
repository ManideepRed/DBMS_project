const User = require('../models/User');
const University = require('../models/University');
const Textbook = require('../models/Textbook');
const Topic = require('../models/Topic');
const Program = require('../models/Program');

// Approve instructor
exports.approveInstructor = async (req,res)=>{
  const user = await User.findById(req.params.id);

  if(!user)
    return res.status(404).json({msg:"User not found"});

  user.role = "instructor";
  await user.save();

  res.json({msg:"Instructor approved"});
};


// Make admin
exports.makeAdmin = async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user)
    return res.status(404).json({ msg: 'User not found' });

  user.role = 'systemAdmin';
  await user.save();

  res.json({ msg: 'User is now admin' });
};

// Make analyst
exports.makeAnalyst = async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user)
    return res.status(404).json({ msg: 'User not found' });

  user.role = 'dataAnalyst';
  await user.save();

  res.json({ msg: 'User is now analyst' });
};

// Remove privilege (back to student)
exports.removePrivilege = async (req,res)=>{
  const user = await User.findById(req.params.id);

  if(!user)
    return res.status(404).json({msg:"User not found"});

  // prevent deleting last admin
  if(user.role==="systemAdmin"){
    const count = await User.countDocuments({role:"systemAdmin"});
    if(count<=1){
      return res.status(400).json({
        msg:"Cannot delete last admin"
      });
    }
  }

  await User.findByIdAndDelete(req.params.id);

  res.json({ msg: 'User deleted' });
};

// List approved instructors (for admin to assign to courses)
exports.approvedInstructors = async (req, res) => {
  const instructors = await User.find({ role: 'instructor' })
    .select('_id name email')
    .sort({ name: 1 });
  res.json(instructors);
};

// List all universities (shared by all admins)
exports.getUniversities = async (req, res) => {
  const universities = await University.find().sort({ name: 1 });
  res.json(universities);
};

// Add university 
exports.addUniversity = async (req, res) => {
  const { name, country, website } = req.body;
  if (!name) return res.status(400).json({ msg: 'University name is required' });
  const university = await University.create({ name, country, website });
  res.status(201).json(university);
};

// List all textbooks (for admin to assign to courses)
exports.getTextbooks = async (req, res) => {
  const textbooks = await Textbook.find().sort({ bookName: 1 });
  res.json(textbooks);
};

// Add textbook 
exports.addTextbook = async (req, res) => {
  const { bookName } = req.body;
  if (!bookName) return res.status(400).json({ msg: 'Book name is required' });
  const textbook = await Textbook.create({ bookName });
  res.status(201).json(textbook);
};

// List all topics (for admin to assign to courses)
exports.getTopics = async (req, res) => {
  const topics = await Topic.find().sort({ name: 1 });
  res.json(topics);
};

// Add topic 
exports.addTopic = async (req, res) => {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ msg: 'Topic name is required' });
  const topic = await Topic.create({ name, description });
  res.status(201).json(topic);
};

// List all programs
exports.getPrograms = async (req, res) => {
  const programs = await Program.find().sort({ name: 1 });
  res.json(programs);
};

// Add program 
exports.addProgram = async (req, res) => {
  const { name, type, description } = req.body;
  if (!name) return res.status(400).json({ msg: 'Program name is required' });
  const program = await Program.create({ name, type, description });
  res.status(201).json(program);
};

