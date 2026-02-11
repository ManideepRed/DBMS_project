const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// REGISTER
exports.register = async (req,res)=>{
  try{
    const {name,email,password,role,secretKey} = req.body;

    if(!name || !email || !password)
      return res.status(400).json({msg:"All fields required"});



    // Role logic
    let assignedRole="student";

    // Instructor
    if(role==="instructor")
      assignedRole="pendingInstructor";

    // Admin
    if(role==="systemAdmin"){
      if(secretKey!==process.env.ADMIN_KEY)
        return res.status(403).json({msg:"Invalid admin key"});
      assignedRole="systemAdmin";
    }

    // Analyst
    if(role==="dataAnalyst"){
      if(secretKey!==process.env.ANALYST_KEY)
        return res.status(403).json({msg:"Invalid analyst key"});
      assignedRole="dataAnalyst";
    }


    const exists = await User.findOne({email});
    if(exists)
      return res.status(400).json({msg:"Email exists"});

    const hash = await bcrypt.hash(password,10);

    await User.create({
      name,email,password:hash,role:assignedRole
    });

    res.json({msg:"Registered"});

  }catch(err){
    res.status(500).json({error:err.message});
  }
};



// LOGIN
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ msg: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(400).json({ msg: 'Invalid credentials' });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
  token,
  role:user.role,
  name:user.name,
  profileCompleted:user.profileCompleted
});


  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.completeProfile = async (req,res)=>{
  try{
    console.log("REQ.USER:", req.user);

    const user = await User.findById(req.user.id);

    if(!user){
      console.log("User not found");
      return res.status(404).json({msg:"User not found"});
    }

    console.log("Updating user:", user._id);

    Object.assign(user,req.body);

    user.profileCompleted = true;

    await user.save();

    console.log("Saved. profileCompleted =", user.profileCompleted);

    res.json({msg:"Profile completed"});

  }catch(err){
    console.log("ERROR:", err);
    res.status(500).json({msg:"Server error"});
  }
};


