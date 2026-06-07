const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config(); // Loads environmental variables from our .env file

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json()); // Allows our server to parse incoming JSON data in request bodies

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Database Connected Successfully"))
  .catch(err => console.error("❌ Database Connection Error:", err));

const ProjectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  status: { type: String, default: "In Progress" },
  createdAt: { type: Date, default: Date.now }
});

// Create a model based on the schema. This model gives us built-in methods like .find() and .save()
const Project = mongoose.model('Project', ProjectSchema);



// 1. READ: Get all projects
app.get('/api/projects', async (req, res) => {
  try {
    const projects = await Project.find(); // Fetches everything from the collection
    res.status(200).json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 2. CREATE: Add a new project
app.post('/api/projects', async (req, res) => {
  try {
    const newProject = new Project({
      title: req.body.title,
      description: req.body.description,
      status: req.body.status
    });
    const savedProject = await newProject.save(); // Saves it to MongoDB
    res.status(201).json(savedProject);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 3. DELETE: Remove a project by ID
app.delete('/api/projects/:id', async (req, res) => {
  try {
    const deletedProject = await Project.findByIdAndDelete(req.params.id);
    if (!deletedProject) return res.status(404).json({ message: "Project not found" });
    res.status(200).json({ message: "Project deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`🚀 Server running dynamically on port ${PORT}`);
});