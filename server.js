const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// MIDDLEWARE
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));  
app.use(express.json());  // Parsing
app.use(express.static('public'));  

//connect to MongoDB
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/blog-api';

mongoose.connect(mongoUri)
  .then(() => {
    console.log('Successfully connected to MongoDB');
  })
  .catch((err) => {
    console.error('Error to connect to MongoDB:', err);
  });

// ROUTES
app.use('/blogs', require('./routes/blogs'));

// main route
app.get('/', (req, res) => {
  res.send(`
    <h1>Blog CRUD API</h1>
    <p>API launched! Use endpoints:</p>
    <ul>
      <li>POST /blogs - Create blog post</li>
      <li>GET /blogs - Get all blog posts</li>
      <li>GET /blogs/:id - Get blog post by ID</li>
      <li>PUT /blogs/:id - Update blog post</li>
      <li>DELETE /blogs/:id - Delete blog post</li>
    </ul>
  `);
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// START THE SERVER
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
