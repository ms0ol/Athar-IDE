import React, { useState } from 'react';
import { useFileContext } from '../context/FileContext';
import { File, Plus, Trash2, FileCode2, AlertCircle } from 'lucide-react';

export const FileTree: React.FC = () => {
  const { files, activeFile, setActiveFile, createFile, deleteFile } = useFileContext();
  const [newFileName, setNewFileName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFileName.trim();

    if (!trimmed) {
      setError('File name cannot be empty');
      return;
    }

    // Basic filename validation
    if (!/^[a-zA-Z0-9_\-\.]+$/.test(trimmed)) {
      setError('Invalid file name. Use alphanumeric characters, dots, hyphens or underscores.');
      return;
    }

    if (files[trimmed] !== undefined) {
      setError('A file with this name already exists');
      return;
    }

    createFile(trimmed);
    setNewFileName('');
    setError(null);
  };

  // Get file icon based on extension
  const getFileIcon = (fileName: string) => {
    if (fileName.endsWith('.html')) {
      return <FileCode2 className="w-4 h-4 text-orange-500 shrink-0" />;
    }
    if (fileName.endsWith('.css')) {
      return <FileCode2 className="w-4 h-4 text-blue-400 shrink-0" />;
    }
    if (fileName.endsWith('.js') || fileName.endsWith('.jsx')) {
      return <FileCode2 className="w-4 h-4 text-amber-400 shrink-0" />;
    }
    return <File className="w-4 h-4 text-slate-400 shrink-0" />;
  };

  const isCoreFile = (fileName: string) => {
    return fileName === 'index.html';
  };

  const fileList = Object.keys(files);

  return (
    <div className="w-68 bg-slate-900 text-slate-100 flex flex-col border-r border-slate-800 h-full select-none" id="file-tree-sidebar">
      {/* Sidebar Header */}
      <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <span className="font-semibold text-xs uppercase tracking-wider text-slate-400 font-mono">Files Explorer</span>
        <span className="text-xxs px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono">
          VFS
        </span>
      </div>

      {/* Add File Module */}
      <div className="p-3 border-b border-slate-800">
        <form onSubmit={handleSubmit} className="flex gap-1.5" id="add-file-form">
          <input
            type="text"
            id="new-file-input"
            value={newFileName}
            onChange={(e) => {
              setNewFileName(e.target.value);
              setError(null);
            }}
            placeholder="e.g. Component.jsx"
            className="flex-1 bg-slate-950 border border-slate-800 text-base md:text-xs px-2.5 py-1.5 rounded text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-sans transition-colors"
          />
          <button
            type="submit"
            id="create-file-btn"
            title="Create New File"
            className="p-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded transition-colors active:scale-95 cursor-pointer flex items-center justify-center font-sans"
          >
            <Plus className="w-4 h-4" />
          </button>
        </form>
        {error && (
          <div className="mt-2 text-rose-400 text-xxs flex items-start gap-1 font-sans" id="file-tree-error">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* File List */}
      <div className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5 scrollbar-thin" id="file-list-container">
        {fileList.length === 0 ? (
          <p className="text-slate-600 text-xs text-center font-sans mt-4">Workspace is empty.</p>
        ) : (
          fileList.map((fileName) => {
            const isActive = activeFile === fileName;
            return (
              <div
                key={fileName}
                id={`file-item-${fileName.replace('.', '-')}`}
                className={`group flex items-center justify-between px-2.5 py-1.5 rounded text-xs leading-none transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-indigo-650 text-white font-medium'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
                onClick={() => setActiveFile(fileName)}
              >
                <div className="flex items-center gap-2 overflow-hidden mr-2">
                  {getFileIcon(fileName)}
                  <span className="truncate font-mono">{fileName}</span>
                </div>

                {!isCoreFile(fileName) && (
                  <button
                    id={`delete-file-btn-${fileName.replace('.', '-')}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Are you sure you want to delete ${fileName}?`)) {
                        deleteFile(fileName);
                      }
                    }}
                    title={`Delete ${fileName}`}
                    className={`opacity-0 group-hover:opacity-100 p-1 rounded font-sans transition-opacity hover:bg-rose-500/20 text-slate-500 hover:text-rose-400 cursor-pointer ${
                      isActive ? 'text-white' : ''
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
