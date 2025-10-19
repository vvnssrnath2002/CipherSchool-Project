import React, { useEffect, useMemo, useState, useRef } from 'react';
import Header from './components/Header';
import FileExplorer from './components/FileExplorer';
import axios from 'axios';
import templateProject from './templates/templateProject.json';
import {
  SandpackProvider,
  SandpackLayout,
  SandpackCodeEditor,
  SandpackPreview,
  useSandpack
} from '@codesandbox/sandpack-react';

const API = 'http://localhost:4000/api';

function SandpackInner({ files, activeFile, onChange }) {
  // Sandpack expects files keyed without leading slash usually; we'll feed as root keys.
  const prepared = {};
  Object.entries(files).forEach(([k, v]) => {
    // Sandpack likes paths like /src/App.js — it's OK
    prepared[k] = v;
  });

  return (
    <SandpackProvider template="react" files={prepared} customSetup={{
      dependencies: {
        react: "18.2.0",
        "react-dom": "18.2.0"
      }
    }}>
      <SandpackLayout>
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <div style={{ flex: 1, minHeight: 0 }}>
            <SandpackCodeEditor
              showTabs
              showLineNumbers
              style={{ height: '100%' }}
              ref={null}
              // We rely on Sandpack internal editor, so detect changes using message bus below
            />
          </div>
          <div style={{ height: 300, borderTop: '1px solid #eee' }}>
            <SandpackPreview />
          </div>
        </div>
      </SandpackLayout>
    </SandpackProvider>
  );
}

export default function App() {
  // project structure: { id, name, files: { path: content } }
  const [project, setProject] = useState(() => {
    // try localStorage quick load
    const v = localStorage.getItem('cipherstudio:project');
    return v ? JSON.parse(v) : templateProject;
  });
  const [activeFile, setActiveFile] = useState(Object.keys(project.files)[0] || '/src/App.js');
  const [projectName, setProjectName] = useState(project.name || 'My Project');
  const [autosave, setAutosave] = useState(true);
  const saveTimer = useRef(null);

  // Keep localStorage autosave
  useEffect(() => {
    if (autosave) {
      localStorage.setItem('cipherstudio:project', JSON.stringify(project));
    }
  }, [project, autosave]);

  // basic change handler for file content
  function setFileContent(path, content) {
    setProject(prev => {
      const next = { ...prev, files: { ...prev.files, [path]: content } };
      if (autosave) {
        localStorage.setItem('cipherstudio:project', JSON.stringify(next));
      }
      return next;
    });
  }

  async function saveToServer() {
    const payload = { id: project.id && project.id !== 'TEMPLATE' ? project.id : undefined, name: projectName, files: project.files, createdAt: project.createdAt };
    try {
      const res = await axios.post(`${API}/project`, payload);
      const id = res.data.id;
      setProject(prev => ({ ...prev, id, name: projectName, updatedAt: new Date().toISOString() }));
      alert('Saved to server. Project id: ' + id);
    } catch (err) {
      console.error(err);
      alert('Failed to save to server. See console.');
    }
  }

  async function loadProjectFromServer() {
    // prompt for id
    const id = prompt('Enter project id to load (see backend /api/projects):');
    if (!id) return;
    try {
      const res = await axios.get(`${API}/project/${id}`);
      setProject(res.data);
      setProjectName(res.data.name);
      setActiveFile(Object.keys(res.data.files)[0]);
      localStorage.setItem('cipherstudio:project', JSON.stringify(res.data));
      alert('Loaded project: ' + res.data.name);
    } catch (e) {
      console.error(e);
      alert('Failed to load project');
    }
  }

  function createFile(path) {
    if (!path.startsWith('/')) path = '/' + path;
    if (project.files[path]) {
      alert('File exists');
      return;
    }
    setProject(prev => ({ ...prev, files: { ...prev.files, [path]: '// new file\n' } }));
    setActiveFile(path);
  }

  function deleteFile(path) {
    const copy = { ...project.files };
    delete copy[path];
    setProject(prev => ({ ...prev, files: copy }));
    const keys = Object.keys(copy);
    setActiveFile(keys[0] || '');
  }

  function renameFile(oldPath, newPath) {
    if (!newPath.startsWith('/')) newPath = '/' + newPath;
    const copy = { ...project.files };
    copy[newPath] = copy[oldPath] || '';
    delete copy[oldPath];
    setProject(prev => ({ ...prev, files: copy }));
    setActiveFile(newPath);
  }

  // Basic in-editor editing using a simple textarea fallback if Sandpack editor change hookup is complicated.
  // For now, map simple editor component:
  function EditorArea() {
    const content = project.files[activeFile] ?? '';
    return (
      <div className="flex flex-col h-full">
        <div className="p-2 border-b bg-gray-50">
          <div className="text-sm text-gray-600">Editing: <code>{activeFile}</code></div>
        </div>
        <textarea
          className="flex-1 w-full p-3 font-mono text-sm"
          value={content}
          onChange={(e) => setFileContent(activeFile, e.target.value)}
          style={{ minHeight: 0, resize: 'none' }}
        />
      </div>
    );
  }

  // Prepare files for Sandpack preview (it will re-run preview automatically)
  const sandpackFiles = useMemo(() => {
    // Sandpack expects an index /src/index.js and a package.json
    return project.files;
  }, [project.files]);

  return (
    <div className="h-screen flex flex-col">
      <Header
        onSave={saveToServer}
        onCreate={(name) => setProjectName(name)}
        projectName={projectName}
        onToggleAutoSave={() => setAutosave(v => !v)}
        autosaveEnabled={autosave}
        onLoad={loadProjectFromServer}
      />

      <div className="flex flex-1 overflow-hidden">
        <div className="w-72 border-r flex flex-col">
          <FileExplorer
            files={project.files}
            onOpen={(f) => setActiveFile(f)}
            onCreateFile={createFile}
            onDeleteFile={deleteFile}
            onRenameFile={renameFile}
          />
        </div>

        <div className="flex-1 flex flex-col">
          <div className="flex-1 flex overflow-hidden">
            <div className="w-1/2 border-r flex flex-col">
              <div className="p-2 border-b">
                <div className="text-sm text-gray-700">Editor</div>
              </div>
              <div className="flex-1 overflow-auto">
                <EditorArea />
              </div>
            </div>

            <div className="w-1/2 flex flex-col">
              <div className="p-2 border-b">
                <div className="text-sm text-gray-700">Live Preview</div>
              </div>

              <div className="flex-1 overflow-hidden">
                {/* Sandpack-based preview */}
                <SandpackProvider template="react" files={sandpackFiles} customSetup={{
                  dependencies: {
                    react: "18.2.0",
                    "react-dom": "18.2.0"
                  }
                }}>
                  <div style={{height: '100%', display:'flex', flexDirection:'column'}}>
                    <div style={{flex:1, minHeight:0}}>
                      <SandpackPreview style={{height:'100%'}} />
                    </div>
                  </div>
                </SandpackProvider>
              </div>
            </div>
          </div>

          <div className="p-2 border-t text-sm text-gray-600">
            Tip: The editor edits the project's files directly. Save to backend to persist. Use Load to fetch saved projects.
          </div>
        </div>
      </div>
    </div>
  );
}
