import React, { useState, useEffect, useRef } from 'react';
import { useFileContext } from '../context/FileContext';
import { 
  File, 
  Plus, 
  Trash2, 
  FileCode2, 
  AlertCircle, 
  MoreVertical, 
  Folder, 
  FolderPlus, 
  Upload, 
  DownloadCloud, 
  ChevronDown, 
  ChevronRight, 
  FolderClosed,
  Archive
} from 'lucide-react';
import JSZip from 'jszip';

interface TreeItem {
  name: string;
  path: string; // complete key in files, e.g. "components/Header.jsx"
  isFolder: boolean;
  children: TreeItem[];
}

export const FileTree: React.FC = () => {
  const { 
    files, 
    activeFile, 
    setActiveFile, 
    createFile, 
    createFolder, 
    deleteFile, 
    deleteFolder,
    createFileWithContent
  } = useFileContext();

  const [inputMode, setInputMode] = useState<'none' | 'file' | 'folder'>('none');
  const [inputValue, setInputValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Maintain expandable folder state locally (path -> boolean)
  const [expandedFolders, setExpandedFolders] = useState<{ [path: string]: boolean }>({
    'components/': true
  });
  
  // Track open contextual three-dot menus
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Close menus on clicking outside
  useEffect(() => {
    const handleGlobalClick = () => {
      setActiveDropdown(null);
    };
    window.addEventListener('click', handleGlobalClick);
    return () => {
      window.removeEventListener('click', handleGlobalClick);
    };
  }, []);

  const handleDropdownToggle = (e: React.MouseEvent, path: string) => {
    e.stopPropagation();
    setActiveDropdown((prev) => (prev === path ? null : path));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();

    if (!trimmed) {
      setError('يرجى إدخال اسم صحيح');
      return;
    }

    // Alphanumeric, dot, dash, slash, underscore format support for structure separation
    if (!/^[a-zA-Z0-9_\-\.\/]+$/.test(trimmed)) {
      setError('الاسم يحتوي على رموز غير صالحة. استخدم حروف وأرقام ونقاط أو مائلات.');
      return;
    }

    if (inputMode === 'file') {
      // If a file already exists, createFileWithContent (called via context) triggers the overlay dialog
      createFileWithContent(trimmed, '', false);
    } else if (inputMode === 'folder') {
      createFolder(trimmed);
      // Auto expand newly created directory
      const cleanFolder = trimmed.endsWith('/') ? trimmed : trimmed + '/';
      setExpandedFolders((prev) => ({ ...prev, [cleanFolder]: true }));
    }

    setInputValue('');
    setInputMode('none');
    setError(null);
  };

  // Plaintext native reader for multiple selected files
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = e.target.files;
    if (!uploadedFiles) return;

    Array.from(uploadedFiles).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = (event.target?.result as string) || '';
        // Triggers overwrite checks inside context!
        createFileWithContent(file.name, text, false);
      };
      reader.readAsText(file);
    });

    // Reset input
    e.target.value = '';
  };

  // Download raw file format plaintext helper
  const handleDownloadFile = (path: string, content: string) => {
    try {
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const fileName = path.split('/').pop() || 'file';
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Failed to download single file', err);
    }
  };

  // JSZip project archiver output
  const handleDownloadZip = async () => {
    try {
      const zip = new JSZip();
      
      Object.keys(files).forEach((filePath) => {
        if (filePath.endsWith('/')) {
          zip.folder(filePath.slice(0, -1));
        } else {
          zip.file(filePath, files[filePath] || '');
        }
      });

      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = url;
      link.download = `project-exports.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('ZIP generation failed', err);
    }
  };

  // Get file type color/icons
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
    if (fileName.endsWith('.ts') || fileName.endsWith('.tsx')) {
      return <FileCode2 className="w-4 h-4 text-indigo-400 shrink-0" />;
    }
    return <File className="w-4 h-4 text-slate-400 shrink-0" />;
  };

  // Build the hierarchical tree from the VFS dictionary
  const buildTree = (filesMap: { [path: string]: string }) => {
    const root: TreeItem = { name: 'root', path: '', isFolder: true, children: [] };

    // Part 1: folders
    Object.keys(filesMap).forEach((filePath) => {
      if (filePath.endsWith('/')) {
        const cleanPath = filePath.slice(0, -1);
        const parts = cleanPath.split('/');
        let current = root;
        let currentPath = '';

        for (let i = 0; i < parts.length; i++) {
          const part = parts[i];
          currentPath = currentPath ? `${currentPath}/${part}` : part;
          const fullFolderKey = `${currentPath}/`;

          let item = current.children.find((c) => c.name === part && c.isFolder);
          if (!item) {
            item = {
              name: part,
              path: fullFolderKey,
              isFolder: true,
              children: [],
            };
            current.children.push(item);
          }
          current = item;
        }
      }
    });

    // Part 2: files
    Object.keys(filesMap).forEach((filePath) => {
      if (filePath.endsWith('/')) return;

      const parts = filePath.split('/');
      let current = root;
      let currentPath = '';

      for (let i = 0; i < parts.length - 1; i++) {
        const part = parts[i];
        currentPath = currentPath ? `${currentPath}/${part}` : part;
        const fullFolderKey = `${currentPath}/`;

        let item = current.children.find((c) => c.name === part && c.isFolder);
        if (!item) {
          item = {
            name: part,
            path: fullFolderKey,
            isFolder: true,
            children: [],
          };
          current.children.push(item);
        }
        current = item;
      }

      const fileName = parts[parts.length - 1];
      if (fileName) {
        current.children.push({
          name: fileName,
          path: filePath,
          isFolder: false,
          children: [],
        });
      }
    });

    // Alphabetical sorter (folders first)
    const sortTree = (item: TreeItem) => {
      item.children.sort((a, b) => {
        if (a.isFolder && !b.isFolder) return -1;
        if (!a.isFolder && b.isFolder) return 1;
        return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
      });
      item.children.forEach(sortTree);
    };

    sortTree(root);
    return root.children;
  };

  const treeData = buildTree(files);

  const toggleFolder = (path: string) => {
    setExpandedFolders((prev) => ({
      ...prev,
      [path]: !prev[path],
    }));
  };

  // Rendering nested items recursively with indentations and controls
  const renderTreeItem = (item: TreeItem, depth = 0) => {
    const isExpanded = expandedFolders[item.path] ?? false;
    const isSelected = activeFile === item.path;
    const isDropdownOpen = activeDropdown === item.path;

    if (item.isFolder) {
      return (
        <div key={item.path} className="flex flex-col">
          {/* Row Folder element */}
          <div
            className="group flex items-center justify-between px-2 py-1.5 rounded text-xs text-slate-300 hover:bg-slate-800/80 hover:text-slate-100 transition-all cursor-pointer relative"
            style={{ paddingLeft: `${depth * 12 + 8}px` }}
            onClick={() => toggleFolder(item.path)}
          >
            <div className="flex items-center gap-1.5 overflow-hidden mr-2">
              <span className="text-slate-500 hover:text-slate-350">
                {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </span>
              <Folder className="w-4 h-4 text-indigo-400 shrink-0" />
              <span className="truncate font-mono font-medium text-slate-300">{item.name}</span>
            </div>

            {/* Folder three-dots menu dropdown */}
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={(e) => handleDropdownToggle(e, item.path)}
                className="p-1 rounded text-slate-500 hover:text-slate-350 hover:bg-slate-700/50 transition-colors"
                title="Options"
              >
                <MoreVertical className="w-3.5 h-3.5" />
              </button>

              {isDropdownOpen && (
                <div 
                  className="absolute right-0 mt-1 w-36 bg-slate-900 border border-slate-800 rounded-lg shadow-2xl z-50 overflow-hidden py-1 text-right"
                >
                  <button
                    onClick={() => {
                      if (confirm(`هل أنت متأكد من حذف المجلد "${item.name}" بالكامل وبجميع ملفاته التابعة؟`)) {
                        deleteFolder(item.path);
                      }
                      setActiveDropdown(null);
                    }}
                    className="w-full text-right px-3 py-1.5 text-xxs font-semibold text-rose-450 hover:bg-rose-500/10 hover:text-rose-400 flex items-center justify-end gap-1.5 cursor-pointer font-sans"
                  >
                    <span>🗑️ حذف المجلد</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Render children if expanded */}
          {isExpanded && (
            <div className="flex flex-col">
              {item.children.map((child) => renderTreeItem(child, depth + 1))}
            </div>
          )}
        </div>
      );
    } else {
      // File entry row
      return (
        <div
          key={item.path}
          id={`file-item-${item.path.replace(/[\/\.]/g, '-')}`}
          className={`group flex items-center justify-between px-2.5 py-1.5 rounded text-xs transition-all duration-150 cursor-pointer relative ${
            isSelected
              ? 'bg-indigo-650 text-white font-medium shadow'
              : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
          }`}
          style={{ paddingLeft: `${depth * 12 + 22}px` }}
          onClick={() => setActiveFile(item.path)}
        >
          <div className="flex items-center gap-2 overflow-hidden mr-2">
            {getFileIcon(item.name)}
            <span className="truncate font-mono">{item.name}</span>
          </div>

          {/* Context menu for files */}
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={(e) => handleDropdownToggle(e, item.path)}
              className={`p-1 rounded hover:bg-slate-705 transition-colors ${
                isSelected ? 'text-indigo-200' : 'text-slate-500 hover:text-slate-350'
              }`}
              title="Options"
            >
              <MoreVertical className="w-3.5 h-3.5" />
            </button>

            {isDropdownOpen && (
              <div 
                className="absolute right-0 mt-1 w-40 bg-slate-900 border border-slate-800 rounded-lg shadow-2xl z-50 overflow-hidden py-1 text-right"
              >
                <button
                  onClick={() => {
                    handleDownloadFile(item.path, files[item.path] || '');
                    setActiveDropdown(null);
                  }}
                  className="w-full text-right px-3 py-1.5 text-xxs font-semibold text-slate-300 hover:bg-slate-800 flex items-center justify-end gap-1.5 cursor-pointer font-sans"
                >
                  <span>📥 تحميل الملف</span>
                </button>
                
                {/* Prevent deleting critical files directly */}
                {!['index.html', 'main.tsx', 'App.jsx'].includes(item.path) && (
                  <button
                    onClick={() => {
                      if (confirm(`هل أنت متأكد من حذف الملف "${item.name}"؟`)) {
                        deleteFile(item.path);
                      }
                      setActiveDropdown(null);
                    }}
                    className="w-full text-right px-3 py-1.5 text-xxs font-semibold text-rose-450 hover:bg-rose-500/10 hover:text-rose-400 flex items-center justify-end gap-1.5 border-t border-slate-850/50 cursor-pointer font-sans"
                  >
                    <span>🗑️ حذف الملف</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      );
    }
  };

  return (
    <div className="w-68 bg-slate-900 text-slate-100 flex flex-col border-r border-slate-800 h-full select-none shrink-0" id="file-tree-sidebar">
      
      {/* Sidebar Header Title & ZIP triggers */}
      <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <span className="font-semibold text-xxs uppercase tracking-wider text-slate-400 font-mono">Workspace Explorer</span>
        <button
          onClick={handleDownloadZip}
          title="تحميل المشروع كملف مضغوط ZIP"
          className="flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono text-xxs hover:bg-indigo-500/25 cursor-pointer transition-all active:scale-95 shrink-0 font-sans font-medium"
        >
          <Archive className="w-3 h-3 text-indigo-400" />
          <span>تنزيل ZIP</span>
        </button>
      </div>

      {/* Replit-style Quick Actions Bar for Creating File/Folder and Uploads */}
      <div className="px-3 py-2 border-b border-slate-800 flex items-center justify-between gap-1 bg-slate-900/65">
        <span className="text-xxs font-bold text-slate-500">إجراءات سريعة</span>
        
        <div className="flex items-center gap-1">
          {/* Create File button */}
          <button
            onClick={() => {
              setInputMode(inputMode === 'file' ? 'none' : 'file');
              setInputValue('');
              setError(null);
            }}
            title="ملف جديد"
            className={`p-1.5 rounded transition-all cursor-pointer ${
              inputMode === 'file' ? 'bg-indigo-600 text-white' : 'bg-slate-950 hover:bg-slate-800 text-slate-350'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
          </button>

          {/* Create Folder button */}
          <button
            onClick={() => {
              setInputMode(inputMode === 'folder' ? 'none' : 'folder');
              setInputValue('');
              setError(null);
            }}
            title="مجلد جديد"
            className={`p-1.5 rounded transition-all cursor-pointer ${
              inputMode === 'folder' ? 'bg-indigo-600 text-white' : 'bg-slate-950 hover:bg-slate-800 text-slate-350'
            }`}
          >
            <FolderPlus className="w-3.5 h-3.5" />
          </button>

          {/* Upload files trigger */}
          <button
            onClick={() => fileInputRef.current?.click()}
            title="رفع ملفات من الجهاز"
            className="p-1.5 bg-slate-950 hover:bg-slate-800 text-slate-350 rounded transition-all cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
          </button>
          
          <input
            type="file"
            multiple
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
            accept=".html,.css,.js,.jsx,.ts,.tsx,.json,.txt"
          />
        </div>
      </div>

      {/* Sub-Form input drawer panel when active */}
      {inputMode !== 'none' && (
        <div className="p-3 bg-slate-950 border-b border-slate-800 animate-slide-down">
          <form onSubmit={handleFormSubmit} className="flex flex-col gap-2">
            <span className="text-xxs font-semibold text-indigo-400">
              {inputMode === 'file' ? 'اسم الملف الجديد:' : 'اسم المجلد الجديد:'}
            </span>
            <div className="flex gap-1.5">
              <input
                type="text"
                autoFocus
                value={inputValue}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  setError(null);
                }}
                placeholder={inputMode === 'file' ? 'e.g. math.js' : 'e.g. styles'}
                className="flex-1 bg-slate-900 border border-slate-800 text-xs px-2.5 py-1.5 rounded text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xxs font-bold rounded cursor-pointer transition-all active:scale-95"
              >
                إنشاء
              </button>
            </div>
            {error && (
              <div className="text-rose-450 text-xxs flex items-start gap-1 font-sans">
                <AlertCircle className="w-3 h-3 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </form>
        </div>
      )}

      {/* Scrollable Project Directory Tree View */}
      <div className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5 scrollbar-thin scroll-smooth" id="file-list-container">
        {treeData.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-10 text-slate-600">
            <FolderClosed className="w-8 h-8 text-slate-800 mb-2 animate-bounce" />
            <p className="text-xxs font-sans">Workspace is empty.</p>
          </div>
        ) : (
          treeData.map((item) => renderTreeItem(item, 0))
        )}
      </div>

    </div>
  );
};
