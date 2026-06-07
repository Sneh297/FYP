require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const potholeRoutes = require('./routes/potholes');

const app = express();
const PORT = process.env.PORT || 5000;




app.use(cors({
    origin: '*',
    methods: ['GET', 'POST'],
}))

// Middleware

app.use(express.json());

// Serve uploaded images statically so frontend can view them
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// DB Connection
mongoose.connect( 'mongodb://localhost:27017/roadguard')
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error('MongoDB Connection Error:', err));

// Routes
app.use('/api/pothole', potholeRoutes);

app.get('/', (req, res) => {
    res.send('RoadGuard Backend Running');
});
 

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
