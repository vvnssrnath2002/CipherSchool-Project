import React from 'react';

export default function Header({ onSave, onCreate, projectName, onToggleAutoSave, autosaveEnabled, onLoad }) {
  return (
    <header className="flex items-center justify-between bg-gray-100 p-3">
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-semibold">CipherStudio</h2>
        <span className="text-sm text-gray-600">— Browser React IDE</span>
      </div>

      <div className="flex items-center gap-3">
        <input
          className="border rounded px-2 py-1"
          value={projectName}
          onChange={(e) => onCreate?.(e.target.value)}
          placeholder="Project name"
        />
        <button onClick={onSave} className="px-3 py-1 bg-blue-600 text-white rounded">Save</button>
        <button onClick={onLoad} className="px-3 py-1 bg-gray-200 rounded">Load</button>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={autosaveEnabled} onChange={onToggleAutoSave}/>
          Autosave
        </label>
      </div>
    </header>
  );
}
