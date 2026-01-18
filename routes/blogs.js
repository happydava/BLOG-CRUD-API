const express = require('express');
const router = express.Router();
const Blog = require('../models/Blog');

//  POST /blogs  - creating blogs
router.post('/', async (req, res) => {
  try {
    // checking for  title and  body coming
    if (!req.body.title || !req.body.body) {
      return res.status(400).json({
        success: false,
        message: 'Title и body are essential fields'
      });
    }

    // creating new blog post
    const blog = new Blog({
      title: req.body.title,
      body: req.body.body,
      author: req.body.author || 'Anonymous'
    });

    // saving  to database
    const savedBlog = await blog.save();
    
    res.status(201).json({
      success: true,
      message: 'Blog post created successfully',
      data: savedBlog
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating blog post',
      error: error.message
    });
  }
});

//  GET /blogs - getting all blogs
router.get('/', async (req, res) => {
  try {
    // getting all blog posts from database
    const blogs = await Blog.find().sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: blogs.length,
      data: blogs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error getting blog posts',
      error: error.message
    });
  }
});

//  GET /blogs/:id - getting blog by id
router.get('/:id', async (req, res) => {
  try {
    // Checking for valid ID
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ID format'
      });
    }

    const blog = await Blog.findById(req.params.id);
    
    // if blog post not found
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found'
      });
    }

    res.status(200).json({
      success: true,
      data: blog
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error getting blog post',
      error: error.message
    });
  }
});

//  PUT /blogs/:id - Updating blog post
router.put('/:id', async (req, res) => {
  try {
    // Checking for valid ID
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ID format'
      });
    }

    // Checking what data is provided
    if (!req.body.title && !req.body.body && !req.body.author) {
      return res.status(400).json({
        success: false,
        message: 'Please provide data to update'
      });
    }

    // Updating blog post
    const updatedBlog = await Blog.findByIdAndUpdate(
      req.params.id,
      req.body,
      { 
        new: true,  // Returns the updated document
        runValidators: true  // Checks validation
      }
    );

    if (!updatedBlog) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Blog post successfully updated',
      data: updatedBlog
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating blog post',
      error: error.message
    });
  }
});

//  DELETE /blogs/:id - Deleting blog post
router.delete('/:id', async (req, res) => {
  try {
    // Checking for valid ID
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ID format'
      });
    }

    const deletedBlog = await Blog.findByIdAndDelete(req.params.id);

    if (!deletedBlog) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Blog post successfully deleted',
      data: deletedBlog
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting blog post',
      error: error.message
    });
  }
});

module.exports = router;
