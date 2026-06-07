import React, { useState, useEffect } from 'react';
import axios from 'axios';

// This is the absolute address pointing straight to our Express backend API endpoints
const API_URL = 'http://localhost:5000/api/projects';

function App() {
  // --- LEARNING COMPONENT: STATE MANAGEMENT ---
  // State variables act like a local reactive memory buffer.
  // When you update state via its set function, React instantly redraws that specific part of the screen.
  const [projects, setProjects] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  // --- 1. READ: Fetch items when the page loads ---
  useEffect(() => {
    fetchProjects();
  }, []); // The empty array [] tells React: "Only run this code ONCE when the app first opens on screen"

  const fetchProjects = async () => {
    try {
      const response = await axios.get(API_URL);
      setProjects(response.data); // Inject the database array into state memory
    } catch (error) {
      console.error("Error fetching data from API backend:", error);
    }
  };

  // --- 2. CREATE: Submit form data to our Express backend ---
  const handleSubmit = async (e) => {
    e.preventDefault(); // Stop the browser from executing its default, destructive page-reload behavior
    if (!title) return alert("Please type a project title first!");

    try {
      // Send a POST request containing our typed form data as a JSON payload
      const response = await axios.post(API_URL, { title, description });
      
      // Update our screen array efficiently by sticking the new item right onto the end of the existing ones
      setProjects([...projects, response.data]);
      
      // Reset input text fields back to empty strings
      setTitle('');
      setDescription('');
    } catch (error) {
      console.error("Error saving new project item:", error);
    }
  };

  // --- 3. DELETE: Remove an entry by its MongoDB unique ObjectId ---
  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      
      // React Filter Magic: Instantly filter out the item we just deleted from our screen memory
      setProjects(projects.filter(project => project._id !== id));
    } catch (error) {
      console.error("Error removing item:", error);
    }
  };

  // --- USER INTERFACE DESIGN (JSX) ---
  return (
    <div style={{ maxWidth: '600px', margin: '50px auto', padding: '20px', fontFamily: 'system-ui, sans-serif' }}>
      <h2 style={{ borderBottom: '2px solid #eaeaea', paddingBottom: '10px' }}>📋 MERN Project Tracker</h2>
      
      {/* Creation Form input boxes */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px', margin: '25px 0' }}>
        <input 
          type="text" 
          placeholder="What project are you working on?" 
          value={title} 
          onChange={(e) => setTitle(e.target.value)} // As you type, save the characters to title state
          style={{ padding: '10px', fontSize: '16px', borderRadius: '4px', border: '1px solid #ccc' }}
        />
        <textarea 
          placeholder="Add short notes or description... (Optional)" 
          value={description} 
          onChange={(e) => setDescription(e.target.value)}
          style={{ padding: '10px', fontSize: '16px', borderRadius: '4px', border: '1px solid #ccc', minHeight: '60px' }}
        />
        <button type="submit" style={{ padding: '12px', background: '#0070f3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold' }}>
          Add Project Entry
        </button>
      </form>

      {/* Dynamic List Rendering */}
      <h3>Current Tasks ({projects.length})</h3>
      {projects.length === 0 ? (
        <p style={{ color: '#888' }}>Your project list is currently completely empty.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {projects.map((project) => (
            <li key={project._id} style={{ background: '#f9f9f9', border: '1px solid #eee', padding: '15px', marginBottom: '12px', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ fontSize: '18px', color: '#333' }}>{project.title}</strong>
                <p style={{ margin: '5px 0 0 0', color: '#666', fontSize: '14px' }}>{project.description}</p>
              </div>
              <button onClick={() => handleDelete(project._id)} style={{ background: '#ff4d4d', color: 'white', border: 'none', padding: '8px 14px', cursor: 'pointer', borderRadius: '4px', fontWeight: 'semibold' }}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;