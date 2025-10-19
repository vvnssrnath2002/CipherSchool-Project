const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 4000;
const PROJECTS_DIR = path.join(__dirname, 'projects');

// Ensure projects dir exists
if (!fs.existsSync(PROJECTS_DIR)) {
  fs.mkdirSync(PROJECTS_DIR);
}

app.use(express.json({ limit: '5mb' }));
// Allow local dev client origin (Vite default 5173). Change if needed.
app.use(cors({ origin: ['http://localhost:5173'] }));

// List projects (reads filenames)
app.get('/api/projects', (req, res) => {
  const files = fs.readdirSync(PROJECTS_DIR)
    .filter(f => f.endsWith('.json'))
    .map(f => {
      const p = JSON.parse(fs.readFileSync(path.join(PROJECTS_DIR, f)));
      return { id: p.id, name: p.name, updatedAt: p.updatedAt };
    });
  res.json(files);
});

// Create or update project
app.post('/api/project', (req, res) => {
  const data = req.body;
  let id = data.id || uuidv4();
  const project = {
    id,
    name: data.name || `project-${id.slice(0,6)}`,
    files: data.files || {},
    createdAt: data.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  const filepath = path.join(PROJECTS_DIR, `${id}.json`);
  fs.writeFileSync(filepath, JSON.stringify(project, null, 2));
  res.json({ ok: true, id });
});

// Get project by id
app.get('/api/project/:id', (req, res) => {
  const id = req.params.id;
  const filepath = path.join(PROJECTS_DIR, `${id}.json`);
  if (!fs.existsSync(filepath)) {
    return res.status(404).json({ error: 'Project not found' });
  }
  const project = JSON.parse(fs.readFileSync(filepath));
  res.json(project);
});

// Delete project
app.delete('/api/project/:id', (req, res) => {
  const id = req.params.id;
  const filepath = path.join(PROJECTS_DIR, `${id}.json`);
  if (!fs.existsSync(filepath)) {
    return res.status(404).json({ error: 'Project not found' });
  }
  fs.unlinkSync(filepath);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`CipherStudio backend running on http://localhost:${PORT}`);
});
