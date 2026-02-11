const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();


app.use(cors());
app.use(express.json());


app.get('/', (req, res) => {
  res.send('API running...');
});

mongoose.connect(process.env.MONGO_URI)
.then(() => {
  console.log('MongoDB connected');

  app.listen(process.env.PORT || 5000, () => {
    console.log('Server running on port 5000');
  });
})
.catch(err => console.log(err));


const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);



const adminRoutes = require('./routes/admin');
app.use('/api/admin', adminRoutes);



const courseRoutes = require('./routes/course');
app.use('/api/courses', courseRoutes);


const enrollmentRoutes = require('./routes/enrollment');
app.use('/api/enrollments', enrollmentRoutes);


const analyticsRoutes = require('./routes/analytics');
app.use('/api/analytics', analyticsRoutes);


const evaluationRoutes = require('./routes/evaluation');
app.use('/api/evaluations', evaluationRoutes);

const materialRoutes = require('./routes/material');
app.use('/api/materials', materialRoutes);



