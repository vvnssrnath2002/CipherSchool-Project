import React, { useState } from 'react';

export default function FileExplorer({ files, onOpen, onCreateFile, onDeleteFile, onRenameFile }) {
  const [newFileName, setNewFileName] = useState('');
  const [renaming, setRenaming] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  return (
    <div className="h-full flex flex-col">
      <div className="p-2 border-b">
        <input
          className="w-full px-2 py-1 border rounded"
          placeholder="new file e.g. /src/Hello.jsx"
          value={newFileName}
          onChange={(e) => setNewFileName(e.target.value)}
        />
        <div className="mt-2 flex gap-2">
          <button
            className="px-2 py-1 bg-green-500 text-white rounded text-sm"
            onClick={() => { onCreateFile(newFileName || '/src/NewComponent.jsx'); setNewFileName(''); }}
          >
            Create
          </button>
        </div>
      </div>

      <div className="overflow-auto p-2 flex-1">
        <ul className="space-y-2">
          {Object.keys(files).map((f) => (
            <li key={f} className="flex items-center justify-between">
              <button className="text-left w-full" onClick={() => onOpen(f)}>
                <code className="text-sm">{f}</code>
              </button>
              <div className="flex gap-1">
                <button className="text-xs px-2 py-1 border rounded" onClick={() => { setRenaming(f); setRenameValue(f); }}>Rename</button>
                <button className="text-xs px-2 py-1 border rounded" onClick={() => onDeleteFile(f)}>Delete</button>
              </div>
              {renaming === f && (
                <div className="mt-2 w-full flex gap-2">
                  <input className="flex-1 px-2 py-1 border rounded" value={renameValue} onChange={(e)=>setRenameValue(e.target.value)} />
                  <button className="px-2 py-1 bg-blue-500 text-white rounded" onClick={()=>{ onRenameFile(f, renameValue); setRenaming(null); }}>OK</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
