import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useFileContext, Project, FileSystem } from '../context/FileContext';
import { 
  Code2, Plus, Trash2, Layout, Calendar, ChevronRight, Sparkles, FolderKanban,
  File, FileCode2, AlertCircle, MoreVertical, Folder, FolderPlus, Upload, 
  DownloadCloud, ChevronDown, FolderClosed, Archive, RefreshCw, Layers, Terminal,
  AlertTriangle, Info, Copy, Check, Clipboard, CheckSquare, CornerDownLeft, Palette
} from 'lucide-react';
import JSZip from 'jszip';
import CodeMirror from '@uiw/react-codemirror';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { javascript } from '@codemirror/lang-javascript';
import { createTheme } from '@uiw/codemirror-themes';
import { tags as t } from '@lezer/highlight';

// ==========================================
// 1. CODEMIRROR THEMES SECTION
// ==========================================

export const vscodeDark = createTheme({
  theme: 'dark',
  settings: {
    background: '#1e1e1e',
    foreground: '#d4d4d4',
    caret: '#c6c6c6',
    selection: '#264f78',
    lineHighlight: '#2d2d30',
    gutterBackground: '#1e1e1e',
    gutterForeground: '#858585',
  },
  styles: [
    { tag: t.comment, color: '#6a9955', fontStyle: 'italic' },
    { tag: t.variableName, color: '#9cdcfe' },
    { tag: [t.string, t.special(t.string)], color: '#ce9178' },
    { tag: t.keyword, color: '#569cd6' },
    { tag: t.number, color: '#b5cea8' },
    { tag: t.typeName, color: '#4ec9b0' },
    { tag: t.className, color: '#4ec9b0' },
    { tag: t.propertyName, color: '#9cdcfe' },
    { tag: t.operator, color: '#d4d4d4' },
    { tag: t.punctuation, color: '#d4d4d4' },
  ]
});

export const dracula = createTheme({
  theme: 'dark',
  settings: {
    background: '#282a36',
    foreground: '#f8f8f2',
    caret: '#f8f8f0',
    selection: '#44475a',
    lineHighlight: '#343746',
    gutterBackground: '#282a36',
    gutterForeground: '#6272a4',
  },
  styles: [
    { tag: t.comment, color: '#6272a4', fontStyle: 'italic' },
    { tag: t.variableName, color: '#f8f8f2' },
    { tag: [t.string, t.special(t.string)], color: '#f1fa8c' },
    { tag: t.keyword, color: '#ff79c6' },
    { tag: t.number, color: '#bd93f9' },
    { tag: t.typeName, color: '#8be9fd' },
    { tag: t.className, color: '#8be9fd' },
    { tag: t.propertyName, color: '#50fa7b' },
    { tag: t.operator, color: '#ff79c6' },
    { tag: t.punctuation, color: '#f8f8f2' },
  ]
});

export const nord = createTheme({
  theme: 'dark',
  settings: {
    background: '#2e3440',
    foreground: '#d8dee9',
    caret: '#d8dee9',
    selection: '#434c5e',
    lineHighlight: '#3b4252',
    gutterBackground: '#2e3440',
    gutterForeground: '#4c566a',
  },
  styles: [
    { tag: t.comment, color: '#4c566a', fontStyle: 'italic' },
    { tag: t.variableName, color: '#88c0d0' },
    { tag: [t.string, t.special(t.string)], color: '#a3be8c' },
    { tag: t.keyword, color: '#81a1c1' },
    { tag: t.number, color: '#b48ead' },
    { tag: t.typeName, color: '#8fbcbb' },
    { tag: t.className, color: '#8fbcbb' },
    { tag: t.propertyName, color: '#d8dee9' },
    { tag: t.operator, color: '#81a1c1' },
    { tag: t.punctuation, color: '#eceff4' },
  ]
});

export const sublime = createTheme({
  theme: 'dark',
  settings: {
    background: '#272822',
    foreground: '#f8f8f2',
    caret: '#f8f8f0',
    selection: '#49483e',
    lineHighlight: '#3e3d32',
    gutterBackground: '#272822',
    gutterForeground: '#75715e',
  },
  styles: [
    { tag: t.comment, color: '#75715e', fontStyle: 'italic' },
    { tag: t.variableName, color: '#f8f8f2' },
    { tag: [t.string, t.special(t.string)], color: '#e6db74' },
    { tag: t.keyword, color: '#f92672' },
    { tag: t.number, color: '#ae81ff' },
    { tag: t.typeName, color: '#66d9ef' },
    { tag: t.className, color: '#66d9ef' },
    { tag: t.propertyName, color: '#a6e22e' },
    { tag: t.operator, color: '#f92672' },
    { tag: t.punctuation, color: '#f8f8f2' },
  ]
});

export const githubDark = createTheme({
  theme: 'dark',
  settings: {
    background: '#0d1117',
    foreground: '#c9d1d9',
    caret: '#c9d1d9',
    selection: '#21262d',
    lineHighlight: '#161b22',
    gutterBackground: '#0d1117',
    gutterForeground: '#8b949e',
  },
  styles: [
    { tag: t.comment, color: '#8b949e', fontStyle: 'italic' },
    { tag: t.variableName, color: '#c9d1d9' },
    { tag: [t.string, t.special(t.string)], color: '#a5d6ff' },
    { tag: t.keyword, color: '#ff7b72' },
    { tag: t.number, color: '#79c0ff' },
    { tag: t.typeName, color: '#ff7b72' },
    { tag: t.className, color: '#ffa657' },
    { tag: t.propertyName, color: '#79c0ff' },
    { tag: t.operator, color: '#ff7b72' },
    { tag: t.punctuation, color: '#c9d1d9' },
  ]
});

export const githubLight = createTheme({
  theme: 'light',
  settings: {
    background: '#ffffff',
    foreground: '#24292f',
    caret: '#24292f',
    selection: '#add6ff',
    lineHighlight: '#f6f8fa',
    gutterBackground: '#ffffff',
    gutterForeground: '#57606a',
  },
  styles: [
    { tag: t.comment, color: '#6e7781', fontStyle: 'italic' },
    { tag: t.variableName, color: '#24292f' },
    { tag: [t.string, t.special(t.string)], color: '#0a3069' },
    { tag: t.keyword, color: '#cf222e' },
    { tag: t.number, color: '#0550ae' },
    { tag: t.typeName, color: '#953800' },
    { tag: t.className, color: '#e36209' },
    { tag: t.propertyName, color: '#0550ae' },
    { tag: t.operator, color: '#cf222e' },
    { tag: t.punctuation, color: '#24292f' },
  ]
});

export const vscodeLight = createTheme({
  theme: 'light',
  settings: {
    background: '#f3f3f3',
    foreground: '#000000',
    caret: '#000000',
    selection: '#add6ff',
    lineHighlight: '#e4e4e4',
    gutterBackground: '#f3f3f3',
    gutterForeground: '#7a7a7a',
  },
  styles: [
    { tag: t.comment, color: '#008000', fontStyle: 'italic' },
    { tag: t.variableName, color: '#000000' },
    { tag: [t.string, t.special(t.string)], color: '#a31515' },
    { tag: t.keyword, color: '#0000ff' },
    { tag: t.number, color: '#098658' },
    { tag: t.typeName, color: '#267f99' },
    { tag: t.className, color: '#267f99' },
    { tag: t.propertyName, color: '#0451a5' },
    { tag: t.operator, color: '#000000' },
    { tag: t.punctuation, color: '#000000' },
  ]
});

const themeExtensionsMap: { [key: string]: any } = {
  vscodeDark,
  vscodeLight,
  dracula,
  githubDark,
  githubLight,
  nord,
  sublime
};

// ==========================================
// 2. DASHBOARD OVERVIEW SECTION
// ==========================================

export const Dashboard: React.FC = () => {
  const { 
    projects, 
    createProject, 
    deleteProject, 
    setCurrentProjectId, 
    projectError, 
    setProjectError 
  } = useFileContext();

  const [name, setName] = useState('');
  const [template, setTemplate] = useState<'html-css-js' | 'react'>('html-css-js');
  const [error, setError] = useState<string | null>(null);

  // Clear errors when entering or switching views
  useEffect(() => {
    return () => {
      if (setProjectError) {
        setProjectError(null);
      }
    };
  }, [setProjectError]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('يرجى إدخال اسم المشروع أولاً');
      return;
    }
    
    setError(null);
    createProject(trimmed, template);
  };

  const handleNameChange = (val: string) => {
    setName(val);
    setError(null);
    if (projectError) {
      setProjectError(null);
    }
  };

  const formatDate = (isoStr: string) => {
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return isoStr;
    }
  };

  const activeError = error || projectError;

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col justify-between font-sans overflow-y-auto px-4 py-8 md:p-12" id="dashboard-root">
      
      {/* Top Welcome Title */}
      <div className="max-w-5xl mx-auto w-full mb-10 flex flex-col gap-2" id="dashboard-heading">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20 border border-indigo-505/20">
            <Code2 className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">سندبوكس التطبيقات • Web IDE</h1>
        </div>
        <p className="text-slate-400 text-sm md:text-base font-sans leading-relaxed max-w-2xl mt-1">
          مستودع الأكواد والبرمجة الحية. قم بإنشاء مشاريع الويب التفاعلية الخاصة بك واختبارها محلياً دون الحاجة لأي أدوات تثبيت خارجية.
        </p>
      </div>

      {/* Main Grid Layout */}
      <div className="max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-3 gap-8 items-start mb-auto" id="dashboard-main-grid">
        
        {/* Project Creation Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl" id="create-project-card">
          <h2 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5 text-indigo-400" />
            <span>مشروع جديد</span>
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5" id="create-project-form">
            {/* Input Name field */}
            <div className="space-y-1.5">
              <label htmlFor="proj-name" className="text-xs font-semibold text-slate-400">اسم المشروع</label>
              <input
                id="proj-name"
                type="text"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="مثال: تطبيق العداد التفاعلي"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-base md:text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors text-right"
                dir="rtl"
              />
            </div>

            {/* Selector Radio buttons */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400">نوع وهيكل المشروع</label>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => setTemplate('html-css-js')}
                  className={`flex items-start gap-3 p-3 rounded-xl border transition-all text-right cursor-pointer ${
                    template === 'html-css-js'
                      ? 'bg-indigo-650/15 border-indigo-500/80 text-white'
                      : 'bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-800 hover:text-slate-300'
                  }`}
                  dir="rtl"
                >
                  <Layout className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="block font-bold text-sm">HTML / CSS / JS (شفرة حرة)</span>
                    <span className="block text-xxs text-slate-500 mt-1 leading-snug">
                      مناسب لبناء الصفحات السريعة، والتصاميم التفاعلية البسيطة بلغة جافا سكريبت القياسية والـ CSS.
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTemplate('react')}
                  className={`flex items-start gap-3 p-3 rounded-xl border transition-all text-right cursor-pointer ${
                    template === 'react'
                      ? 'bg-indigo-650/15 border-indigo-500/80 text-white'
                      : 'bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-800 hover:text-slate-300'
                  }`}
                  dir="rtl"
                >
                  <Code2 className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="block font-bold text-sm">React Component (مكوّن رياكت)</span>
                    <span className="block text-xxs text-slate-500 mt-1 leading-snug">
                      بناء مكون رياكت تفاعلي بالكامل، استخدام الـ Hooks، محرك تجميع حي، وبنية JSX متكاملة.
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {activeError && (
              <p className="text-rose-400 text-xs text-right font-sans" id="validation-error">
                {activeError}
              </p>
            )}

            <button
               type="submit"
               id="submit-project-btn"
               className="w-full bg-indigo-600 hover:bg-indigo-505 active:bg-indigo-700 text-white font-semibold text-base py-3 px-4 rounded-xl shadow-lg shadow-indigo-600/10 cursor-pointer transition-all flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              <span>إنشاء وتشغيل المشروع</span>
            </button>
          </form>
        </div>

        {/* Existing Projects Dashboard Panel */}
        <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col h-full min-h-[400px]" id="past-projects-card">
          <h2 className="text-lg font-bold text-slate-200 mb-4 flex items-center justify-between" dir="rtl">
            <span className="flex items-center gap-2">
              <FolderKanban className="w-5 h-5 text-indigo-400" />
              <span>مشاريعي السابقة ({projects.length})</span>
            </span>
            <span className="text-xxs px-2 py-0.5 bg-slate-950 rounded text-slate-500 font-mono">WORKSPACE</span>
          </h2>

          <div className="flex-1 overflow-y-auto space-y-3 max-h-[450px] pr-1 scrollbar-thin" id="projects-list-wrapper">
            {projects.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-12 text-slate-600" id="empty-projects">
                <FolderKanban className="w-16 h-16 text-slate-800 mb-3" />
                <p className="text-sm font-semibold max-w-sm font-sans" dir="rtl">
                  لا توجد مشاريع مسبقة حتى الآن. صمّم مشروعك الأول واستمتع بالبرمجة التفاعلية الحية فوراً!
                </p>
              </div>
            ) : (
              projects.map((project: Project) => {
                return (
                  <div
                    key={project.id}
                    id={`project-card-${project.id}`}
                    onClick={() => setCurrentProjectId(project.id)}
                    className="group bg-slate-950 border border-slate-850 hover:border-slate-700 p-4 rounded-xl flex items-center justify-between cursor-pointer transition-all duration-200"
                  >
                    {/* Delete block */}
                    <div className="flex items-center gap-2">
                      <button
                        id={`delete-project-${project.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`هل أنت متأكد من حذف المشروع "${project.name}" نهائياً؟`)) {
                            deleteProject(project.id);
                          }
                        }}
                        title="حذف المشروع"
                        className="p-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer font-sans"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <div className="p-2 bg-slate-900 border border-slate-850 rounded-lg group-hover:translate-x-1 transition-transform">
                        <ChevronRight className="w-4 h-4 text-slate-500" />
                      </div>
                    </div>

                    {/* Meta info details */}
                    <div className="text-right flex flex-col items-end gap-1 overflow-hidden" dir="rtl">
                      <span className="font-bold text-slate-200 group-hover:text-indigo-400 transition-colors text-sm truncate max-w-[280px] sm:max-w-md">
                        {project.name}
                      </span>
                      
                      <div className="flex items-center gap-3 text-xxs text-slate-500 font-mono mt-0.5">
                        <span className="flex items-center gap-1">
                          <span className="text-slate-600 font-sans">تاريخ الإنشاء:</span>
                          <span>{formatDate(project.createdAt)}</span>
                          <Calendar className="w-3 h-3 text-slate-650 ml-0.5" />
                        </span>

                        <span className={`px-2 py-0.5 rounded border ${
                          project.template === 'html-css-js'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                        }`}>
                          {project.template === 'html-css-js' ? 'HTML/CSS/JS' : 'React/JSX'}
                        </span>
                      </div>
                    </div>

                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      {/* Modern footer credit to eliminate slop and look clean */}
      <footer className="mt-12 text-center text-xxs font-mono text-slate-700 max-w-xl mx-auto border-t border-slate-900 pt-6" id="dashboard-footer">
        <span>© 2026 Web IDE Workbench • Powered with Sandboxed React & HTML-compiler execution context</span>
      </footer>

    </div>
  );
};

// ==========================================
// 3. VIRTUAL FILESYSTEM TREE EXPLORER VIEW
// ==========================================

interface TreeItem {
  name: string;
  path: string;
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

    if (!/^[a-zA-Z0-9_\-\.\/]+$/.test(trimmed)) {
      setError('الاسم يحتوي على رموز غير صالحة. استخدم حروف وأرقام ونقاط أو مائلات.');
      return;
    }

    if (inputMode === 'file') {
      createFileWithContent(trimmed, '', false);
    } else if (inputMode === 'folder') {
      createFolder(trimmed);
      const cleanFolder = trimmed.endsWith('/') ? trimmed : trimmed + '/';
      setExpandedFolders((prev) => ({ ...prev, [cleanFolder]: true }));
    }

    setInputValue('');
    setInputMode('none');
    setError(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = e.target.files;
    if (!uploadedFiles) return;

    Array.from(uploadedFiles).forEach((file: any) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = (event.target?.result as string) || '';
        createFileWithContent(file.name, text, false);
      };
      reader.readAsText(file);
    });

    e.target.value = '';
  };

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

  const buildTree = (filesMap: { [path: string]: string }) => {
    const root: TreeItem = { name: 'root', path: '', isFolder: true, children: [] };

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

  const renderTreeItem = (item: TreeItem, depth = 0) => {
    const isExpanded = expandedFolders[item.path] ?? false;
    const isSelected = activeFile === item.path;
    const isDropdownOpen = activeDropdown === item.path;

    if (item.isFolder) {
      return (
        <div key={item.path} className="flex flex-col">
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
                    className="w-full text-right px-3 py-1.5 text-xxs font-semibold text-rose-455 hover:bg-rose-500/10 hover:text-rose-400 flex items-center justify-end gap-1.5 cursor-pointer font-sans"
                  >
                    <span>🗑️ حذف المجلد</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {isExpanded && (
            <div className="flex flex-col">
              {item.children.map((child) => renderTreeItem(child, depth + 1))}
            </div>
          )}
        </div>
      );
    } else {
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
                
                {!['index.html', 'main.tsx', 'App.jsx'].includes(item.path) && (
                  <button
                    onClick={() => {
                      if (confirm(`هل أنت متأكد من حذف الملف "${item.name}"؟`)) {
                        deleteFile(item.path);
                      }
                      setActiveDropdown(null);
                    }}
                    className="w-full text-right px-3 py-1.5 text-xxs font-semibold text-rose-455 hover:bg-rose-500/10 hover:text-rose-400 flex items-center justify-end gap-1.5 border-t border-slate-850/50 cursor-pointer font-sans"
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
      
      <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <span className="font-semibold text-xxs uppercase tracking-wider text-slate-400 font-mono">Workspace Explorer</span>
        <button
          onClick={handleDownloadZip}
          title="تحميل المشروع كملف مضغوط ZIP"
          className="flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-505/10 text-indigo-400 border border-indigo-500/20 font-mono text-xxs hover:bg-indigo-505/25 cursor-pointer transition-all active:scale-95 shrink-0 font-sans font-medium"
        >
          <Archive className="w-3 h-3 text-indigo-400" />
          <span>تنزيل ZIP</span>
        </button>
      </div>

      <div className="px-3 py-2 border-b border-slate-800 flex items-center justify-between gap-1 bg-slate-900/65">
        <span className="text-xxs font-bold text-slate-500">إجراءات سريعة</span>
        
        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              setInputMode(inputMode === 'file' ? 'none' : 'file');
              setInputValue('');
              setError(null);
            }}
            title="ملف جديد"
            className={`p-1.5 rounded transition-all cursor-pointer ${
              inputMode === 'file' ? 'bg-indigo-600 text-white' : 'bg-slate-950 hover:bg-slate-800 text-slate-355'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => {
              setInputMode(inputMode === 'folder' ? 'none' : 'folder');
              setInputValue('');
              setError(null);
            }}
            title="مجلد جديد"
            className={`p-1.5 rounded transition-all cursor-pointer ${
              inputMode === 'folder' ? 'bg-indigo-600 text-white' : 'bg-slate-950 hover:bg-slate-800 text-slate-355'
            }`}
          >
            <FolderPlus className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            title="رفع ملفات من الجهاز"
            className="p-1.5 bg-slate-950 hover:bg-slate-800 text-slate-355 rounded transition-all cursor-pointer"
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
                className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-505 text-white text-xxs font-bold rounded cursor-pointer transition-all active:scale-95"
              >
                إنشاء
              </button>
            </div>
            {error && (
              <div className="text-rose-455 text-xxs flex items-start gap-1 font-sans">
                <AlertCircle className="w-3 h-3 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </form>
        </div>
      )}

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

// ==========================================
// 4. WORKSPACE SOURCE CODE EDITOR VIEW
// ==========================================

export const CodeEditor: React.FC = () => {
  const { 
    files, 
    activeFile, 
    updateFileContent, 
    editorTheme, 
    setEditorTheme,
    conflict,
  } = useFileContext();

  const editorViewRef = useRef<any>(null);
  const [copied, setCopied] = useState(false);
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pasteInput, setPasteInput] = useState('');

  const [localValue, setLocalValue] = useState('');
  const activeFileRef = useRef(activeFile);
  const localValueRef = useRef('');
  const valueChangeTimerRef = useRef<NodeJS.Timeout | null>(null);

  const filesRef = useRef(files);
  const updateFileContentRef = useRef(updateFileContent);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  useEffect(() => {
    updateFileContentRef.current = updateFileContent;
  }, [updateFileContent]);

  const flushChangesToContext = useCallback(() => {
    if (valueChangeTimerRef.current) {
      clearTimeout(valueChangeTimerRef.current);
      valueChangeTimerRef.current = null;
    }
    const currentActive = activeFileRef.current;
    if (currentActive && filesRef.current[currentActive] !== undefined) {
      const currentText = localValueRef.current;
      if (currentText !== filesRef.current[currentActive]) {
        updateFileContentRef.current(currentActive, currentText);
      }
    }
  }, []);

  useEffect(() => {
    if (activeFileRef.current !== activeFile) {
      flushChangesToContext();
    }
    
    const initialText = filesRef.current[activeFile] ?? '';
    setLocalValue(initialText);
    localValueRef.current = initialText;
    activeFileRef.current = activeFile;
  }, [activeFile, flushChangesToContext]);

  const activeFileContent = files[activeFile] ?? '';
  useEffect(() => {
    if (activeFileContent !== localValueRef.current) {
      setLocalValue(activeFileContent);
      localValueRef.current = activeFileContent;
    }
  }, [activeFileContent]);

  useEffect(() => {
    return () => {
      if (valueChangeTimerRef.current) {
        clearTimeout(valueChangeTimerRef.current);
      }
      const currentActive = activeFileRef.current;
      if (currentActive) {
        const textToSave = localValueRef.current;
        updateFileContentRef.current(currentActive, textToSave);
      }
    };
  }, []);

  const getLanguageFromFilename = (fileName: string): string => {
    if (fileName.endsWith('.html')) return 'html';
    if (fileName.endsWith('.css')) return 'css';
    if (fileName.endsWith('.js') || fileName.endsWith('.jsx')) return 'javascript';
    if (fileName.endsWith('.ts') || fileName.endsWith('.tsx')) return 'typescript';
    if (fileName.endsWith('.json')) return 'json';
    return 'plaintext';
  };

  const getLanguageExtension = (fileName: string) => {
    if (fileName.endsWith('.html')) return [html()];
    if (fileName.endsWith('.css')) return [css()];
    if (fileName.endsWith('.js') || fileName.endsWith('.jsx')) {
      return [javascript({ jsx: true })];
    }
    if (fileName.endsWith('.ts') || fileName.endsWith('.tsx')) {
      return [javascript({ jsx: true, typescript: true })];
    }
    return [];
  };

  const currentLanguage = getLanguageFromFilename(activeFile);

  const handleEditorChange = (value: string) => {
    setLocalValue(value);
    localValueRef.current = value;

    if (valueChangeTimerRef.current) {
      clearTimeout(valueChangeTimerRef.current);
    }

    valueChangeTimerRef.current = setTimeout(() => {
      if (activeFileRef.current) {
        updateFileContent(activeFileRef.current, value);
      }
    }, 250);
  };

  const handleSelectAll = () => {
    const view = editorViewRef.current;
    if (view) {
      view.focus();
      view.dispatch({
        selection: { anchor: 0, head: view.state.doc.length }
      });
    }
  };

  const handleCopy = async () => {
    const view = editorViewRef.current;
    if (view) {
      view.focus();
      const selection = view.state.selection.main;
      let textToCopy = '';
      if (selection.from !== selection.to) {
        textToCopy = view.state.sliceDoc(selection.from, selection.to);
      } else {
        textToCopy = view.state.doc.toString();
      }

      try {
        await navigator.clipboard.writeText(textToCopy);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        const tempTextArea = document.createElement('textarea');
        tempTextArea.value = textToCopy;
        document.body.appendChild(tempTextArea);
        tempTextArea.select();
        document.execCommand('copy');
        document.body.removeChild(tempTextArea);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  const handlePaste = async () => {
    const view = editorViewRef.current;
    if (view) {
      view.focus();
      try {
        const text = await navigator.clipboard.readText();
        if (text) {
          view.dispatch(view.state.replaceSelection(text));
          return;
        } else {
          setPasteInput('');
          setShowPasteModal(true);
        }
      } catch (err) {
        setPasteInput('');
        setShowPasteModal(true);
      }
    }
  };

  const injectPastedCode = () => {
    const view = editorViewRef.current;
    if (view && pasteInput) {
      view.focus();
      view.dispatch(view.state.replaceSelection(pasteInput));
      setShowPasteModal(false);
      setPasteInput('');
    }
  };

  const handleInsertSymbol = (symbol: string) => {
    const view = editorViewRef.current;
    if (view) {
      view.focus();
      const insertText = symbol === 'Tab' ? '  ' : symbol;
      view.dispatch(view.state.replaceSelection(insertText));
      
      setTimeout(() => {
        view.focus();
      }, 50);
    }
  };

  if (!activeFile) {
    return (
      <div className="flex-1 bg-slate-950 flex flex-col items-center justify-center text-slate-400 p-6" id="no-file-open-container">
        <Code2 className="w-12 h-12 text-slate-600 mb-3 animate-pulse" />
        <p className="text-sm font-sans">No file open</p>
        <p className="text-xs text-slate-600 mt-1 font-sans">Select a file from the explorer sidebar or create a new one to begin coding.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-slate-950 h-full relative" id="code-editor-root">
      
      {conflict && (
        <div className="fixed inset-0 z-[11000] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in" id="conflict-modal">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-5 flex flex-col gap-4 text-center" dir="rtl">
            <div className="mx-auto h-12 w-12 bg-rose-500/10 rounded-full flex items-center justify-center text-rose-500">
              <svg className="h-6 w-6 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 font-sans">تنبيه: الملف موجود بالفعل</h3>
              <p className="text-xs text-slate-400 mt-2 font-sans leading-relaxed">
                الملف <span className="font-mono text-indigo-400 font-semibold break-all">"{conflict.path}"</span> موجود بالفعل في هذا المسار. هل أنت متأكد من رغبتك في استبداله وكتابة البيانات الجديدة فوقه؟
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3.5 mt-2">
              <button
                onClick={conflict.onCancel}
                className="px-4 py-2 bg-slate-950 hover:bg-slate-850 text-slate-400 rounded-xl font-medium text-xs border border-slate-805 cursor-pointer transition-all active:scale-95"
              >
                إلغاء الأمر (Cancel)
              </button>
              <button
                onClick={conflict.onConfirm}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-semibold text-xs cursor-pointer transition-all active:scale-95 shadow-lg shadow-rose-650/10"
              >
                استبدال (Overwrite)
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="h-10 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 select-none shrink-0" id="editor-header">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-950 border-t-2 border-indigo-500 rounded-t text-xs font-mono text-slate-200" key={activeFile}>
            <span className="text-indigo-400 font-bold">&#8226;</span>
            <span className="truncate max-w-40">{activeFile}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 text-xs font-mono text-slate-500 pr-2">
          <div className="flex items-center gap-1 bg-slate-950 border border-slate-850 px-2 py-0.5 rounded text-xxs text-slate-400">
            <Palette className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <select
              value={editorTheme}
              onChange={(e) => setEditorTheme(e.target.value)}
              className="bg-transparent border-none text-slate-305 font-sans cursor-pointer focus:outline-none focus:ring-0 text-xxs outline-none pr-1"
              id="editor-theme-picker"
            >
              <option value="vscodeDark" className="bg-slate-900 text-slate-305">VS Code Dark</option>
              <option value="dracula" className="bg-slate-900 text-slate-305">Dracula</option>
              <option value="nord" className="bg-slate-900 text-slate-305">Nord</option>
              <option value="sublime" className="bg-slate-900 text-slate-305">Sublime</option>
              <option value="githubDark" className="bg-slate-900 text-slate-305">GitHub Dark</option>
              <option value="githubLight" className="bg-slate-900 text-slate-305">GitHub Light</option>
              <option value="vscodeLight" className="bg-slate-900 text-slate-305">VS Code Light</option>
            </select>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 bg-slate-950 border border-slate-850 px-2 py-0.5 rounded text-xxs text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Local Sync</span>
          </div>
          <span className="capitalize text-xxs">{currentLanguage}</span>
        </div>
      </div>

      <div className="bg-slate-900/90 border-b border-slate-800 px-3 py-2 flex items-center justify-between gap-2 overflow-x-auto select-none shrink-0 w-full" id="mobile-clipboard-bar" dir="rtl">
        <div className="flex items-center gap-1.5 font-sans">
          <button
            onClick={handleSelectAll}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-indigo-600/10 hover:bg-indigo-600/20 active:scale-95 text-indigo-400 border border-indigo-500/20 rounded-lg text-xs transition-colors cursor-pointer font-medium"
          >
            <CheckSquare className="w-3.5 h-3.5 text-indigo-400" />
            <span>تحديد الكل</span>
          </button>

          <button
            onClick={handleCopy}
            className={`flex items-center gap-1 px-2.5 py-1.5 active:scale-95 border rounded-lg text-xs transition-colors cursor-pointer font-medium ${
              copied 
                ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400' 
                : 'bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-500/20'
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-indigo-400" />}
            <span>{copied ? 'تم نسخ الكود!' : 'نسخ'}</span>
          </button>

          <button
            onClick={handlePaste}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-indigo-600/10 hover:bg-indigo-600/20 active:scale-95 text-indigo-400 border border-indigo-500/20 rounded-lg text-xs transition-colors cursor-pointer font-medium"
          >
            <Clipboard className="w-3.5 h-3.5 text-indigo-400" />
            <span>لصق</span>
          </button>
        </div>

        <div className="text-xxxs font-mono text-slate-505 flex items-center gap-1 bg-slate-950 px-2 py-1 rounded">
          <Info className="w-3 h-3 text-indigo-500" />
          <span>مساعد اللمس للهاتف</span>
        </div>
      </div>

      <div className="bg-slate-900 border-b border-slate-800/80 px-3 py-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth shrink-0 w-full animate-fade-in" id="keyboard-accessory-strip" style={{ direction: 'ltr' }}>
        {['Tab', '{', '}', '(', ')', '[', ']', '<', '>', '/', ';', '"', "'"].map((sym) => (
          <button
            key={sym}
            onClick={() => handleInsertSymbol(sym)}
            className="flex-shrink-0 h-8 min-w-[34px] px-2 bg-slate-800 hover:bg-slate-705 active:bg-indigo-600 active:text-white border border-slate-705/50 rounded-lg text-slate-200 font-mono text-xs font-semibold transition-all active:scale-95 cursor-pointer flex items-center justify-center shadow-sm"
          >
            {sym}
          </button>
        ))}
      </div>

      <div className="flex-1 w-full overflow-hidden" id="codemirror-wrapper" dir="ltr">
        <CodeMirror
          value={localValue}
          height="100%"
          theme={themeExtensionsMap[editorTheme] || vscodeDark}
          extensions={getLanguageExtension(activeFile)}
          onChange={handleEditorChange}
          onCreateEditor={(view) => {
            editorViewRef.current = view;
          }}
          className="h-full w-full custom-codemirror-style"
          style={{
            fontSize: '14px',
            fontFamily: 'var(--font-mono), monospace',
          }}
        />
      </div>

      {showPasteModal && (
        <div className="fixed inset-0 z-[10000] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in" id="paste-helper-overlay">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-5 flex flex-col gap-4 text-right" dir="rtl">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Clipboard className="w-4.5 h-4.5 text-indigo-400" />
                <span>مساعد وبوابة لصق الكود للهاتف</span>
              </h3>
              <button 
                onClick={() => setShowPasteModal(false)}
                className="text-slate-400 hover:text-slate-200 text-xs px-2.5 py-1 bg-slate-950 border border-slate-850 rounded-lg cursor-pointer"
              >
                إغلاق
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              واجه المتصفح قيود حماية المتصفحات المشتركة لوحدات iFrame والتي تمنع الوصول التلقائي لحافظة النظام. يرجى لصق الكود يدويًا في المربع أدناه ثم اضغط على <b>حقن الكود</b>:
            </p>

            <textarea
              value={pasteInput}
              onChange={(e) => setPasteInput(e.target.value)}
              placeholder="ألصق شفرتك البرمجية هنا..."
              className="w-full h-36 bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 font-mono placeholder-slate-700 focus:outline-none focus:border-indigo-505 overflow-y-auto"
              dir="rtl"
            />

            <div className="flex items-center gap-2 justify-end">
              <button
                onClick={() => setShowPasteModal(false)}
                className="px-4 py-2 bg-slate-950 border border-slate-850 text-slate-401 font-medium text-xs rounded-xl cursor-pointer"
              >
                إلغاء
              </button>
              <button
                onClick={injectPastedCode}
                className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-505 text-white font-semibold text-xs rounded-xl cursor-pointer shadow-lg shadow-indigo-650/10"
              >
                <CornerDownLeft className="w-3.5 h-3.5" />
                <span>حقن الكود في المحرر</span>
              </button>
            </div>

          </div>
        </div>
      )}

      <style>{`
        .custom-codemirror-style .cm-editor {
          height: 100% !important;
        }
        .custom-codemirror-style .cm-scroller {
          font-family: var(--font-mono), ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace !important;
          font-size: 14px !important;
        }
        
        .custom-codemirror-style .cm-activeLine,
        .custom-codemirror-style .cm-activeLineGutter {
          background-color: rgba(148, 163, 184, 0.08) !important;
        }

        .custom-codemirror-style .cm-selectionBackground,
        .custom-codemirror-style ::selection,
        .custom-codemirror-style .cm-content ::selection,
        .custom-codemirror-style .cm-line ::selection,
        .custom-codemirror-style .cm-layer .cm-selectionBackground {
          background-color: rgba(59, 130, 246, 0.5) !important;
        }

        .no-scrollbar::-webkit-scrollbar {
          display: none !important;
        }
        .no-scrollbar {
          -ms-overflow-style: none !important;
          scrollbar-width: none !important;
        }
      `}</style>

    </div>
  );
};

// ==========================================
// 5. LIVE COMPILING OUTPUT PREVIEW ENGINE
// ==========================================

interface ConsoleLogItem {
  id: string;
  type: 'log' | 'info' | 'warn' | 'error';
  args: string[];
  timestamp: string;
}

export const Preview: React.FC = () => {
  const { files, currentTemplate } = useFileContext();
  const [debouncedFiles, setDebouncedFiles] = useState<FileSystem>(files);
  const [key, setKey] = useState(0); 
  const [logs, setLogs] = useState<ConsoleLogItem[]>([]);
  const [showConsole, setShowConsole] = useState<boolean>(true);
  const [filter, setFilter] = useState<'all' | 'log' | 'warn' | 'error'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  const consoleEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedFiles(files);
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [files]);

  useEffect(() => {
    const handleConsoleMessage = (event: MessageEvent) => {
      const data = event.data;
      if (data && data.type === 'WEB_IDE_CONSOLE_LOG') {
        setLogs((prev) => [
          ...prev,
          {
            id: Math.random().toString(36).substring(7) + '-' + Date.now(),
            type: data.logType,
            args: data.args,
            timestamp: data.timestamp,
          }
        ].slice(-150));
      }
    };

    window.addEventListener('message', handleConsoleMessage);
    return () => {
      window.removeEventListener('message', handleConsoleMessage);
    };
  }, []);

  useEffect(() => {
    setLogs([
      {
        id: 'system-' + Date.now(),
        type: 'info',
        args: ['🔄 تم تحديث السندبوكس وبدء رصد المخرجات الحية...'],
        timestamp: new Date().toLocaleTimeString('ar-EG', { hour12: false })
      }
    ]);
  }, [debouncedFiles, key]);

  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  const forceRefresh = () => {
    setKey((prev) => prev + 1);
  };

  const getFilteredLogs = () => {
    return logs.filter((log) => {
      if (filter !== 'all' && log.type !== filter) {
        return false;
      }
      
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        return log.args.some((arg) => arg.toLowerCase().includes(query));
      }

      return true;
    });
  };

  const consoleHookScript = `
    <script>
      (function() {
        const originalConsole = {
          log: console.log,
          info: console.info,
          warn: console.warn,
          error: console.error
        };

        function cleanArg(arg) {
          if (arg === null) return 'null';
          if (arg === undefined) return 'undefined';
          if (typeof arg === 'object') {
            try {
              return JSON.stringify(arg, null, 2);
            } catch(e) {
              return String(arg);
            }
          }
          return String(arg);
        }

        function sendToParent(type, args) {
          window.parent.postMessage({
            type: 'WEB_IDE_CONSOLE_LOG',
            logType: type,
            args: args.map(cleanArg),
            timestamp: new Date().toLocaleTimeString('ar-EG', { hour12: false })
          }, '*');
        }

        console.log = function(...args) {
          originalConsole.log.apply(console, args);
          sendToParent('log', args);
        };
        console.info = function(...args) {
          originalConsole.info.apply(console, args);
          sendToParent('info', args);
        };
        console.warn = function(...args) {
          originalConsole.warn.apply(console, args);
          sendToParent('warn', args);
        };
        console.error = function(...args) {
          originalConsole.error.apply(console, args);
          sendToParent('error', args);
        };

        window.addEventListener('error', function(event) {
          sendToParent('error', [event.message + ' (at ' + event.filename + ':' + event.lineno + ')']);
        });

        window.addEventListener('unhandledrejection', function(event) {
          sendToParent('error', ['Unhandled Promise Rejection: ' + (event.reason ? cleanArg(event.reason) : 'Unknown reason')]);
        });
      })();
    </script>
  `;

  const generateSrcDoc = (): string => {
    const rawHtml = debouncedFiles['index.html'] || '<h1>No index.html template found</h1>';
    const rawCss = debouncedFiles['styles.css'] || '';

    if (currentTemplate === 'html-css-js') {
      let doc = rawHtml;

      const headInsert = `
        ${consoleHookScript}
        <!-- Tailwind CSS Play CDN -->
        <script src="https://cdn.tailwindcss.com"></script>
        <style>
          ${rawCss}
        </style>
      `;

      if (doc.includes('</head>')) {
        doc = doc.replace('</head>', `${headInsert}</head>`);
      } else if (doc.includes('<head>')) {
        doc = doc.replace('<head>', `<head>${headInsert}`);
      } else {
        doc = headInsert + doc;
      }

      const scriptRegex = /<script\b[^>]*src=["']([^"']+)["'][^>]*>([\s\S]*?)<\/script>/gi;
      let match;
      const scriptReplacements: { rawMatch: string; virtualContent: string }[] = [];

      while ((match = scriptRegex.exec(doc)) !== null) {
        const srcPath = match[1];
        let normalizedJSPath = srcPath;
        if (normalizedJSPath.startsWith('./')) {
          normalizedJSPath = normalizedJSPath.substring(2);
        } else if (normalizedJSPath.startsWith('/')) {
          normalizedJSPath = normalizedJSPath.substring(1);
        }

        if (debouncedFiles[normalizedJSPath] !== undefined) {
          scriptReplacements.push({
            rawMatch: match[0],
            virtualContent: `<script type="text/javascript" data-file="${normalizedJSPath}">
              try {
                const code = ${JSON.stringify(debouncedFiles[normalizedJSPath])};
                if (code && code.trim() !== '') {
                  new Function(code)();
                }
              } catch (err) {
                console.error("Error in ${normalizedJSPath}:", err);
                const devError = document.createElement('div');
                devError.style.position = 'fixed';
                devError.style.bottom = '10px';
                devError.style.right = '10px';
                devError.style.background = '#f8d7da';
                devError.style.color = '#721c24';
                devError.style.padding = '12px';
                devError.style.border = '1px solid #f5c6cb';
                devError.style.borderRadius = '6px';
                devError.style.zIndex = '99999';
                devError.style.fontFamily = 'monospace';
                devError.style.fontSize = '12px';
                devError.innerHTML = '<strong>Error in ' + normalizedJSPath + ':</strong> ' + err.message;
                document.body.appendChild(devError);
              }
            </script>`
          });
        }
      }

      scriptReplacements.forEach(({ rawMatch, virtualContent }) => {
        doc = doc.replace(rawMatch, virtualContent);
      });

      const cssLinkRegex = /<link\b[^>]*href=["']([^"']+)["'][^>]*>/gi;
      let cssMatch;
      const cssReplacements: { rawMatch: string; virtualContent: string }[] = [];

      while ((cssMatch = cssLinkRegex.exec(doc)) !== null) {
        const hRef = cssMatch[1];
        let normalizedCSSPath = hRef;
        if (normalizedCSSPath.startsWith('./')) {
          normalizedCSSPath = normalizedCSSPath.substring(2);
        } else if (normalizedCSSPath.startsWith('/')) {
          normalizedCSSPath = normalizedCSSPath.substring(1);
        }

        if (debouncedFiles[normalizedCSSPath] !== undefined) {
          cssReplacements.push({
            rawMatch: cssMatch[0],
            virtualContent: `<style data-file="${normalizedCSSPath}">
              ${debouncedFiles[normalizedCSSPath]}
            </style>`
          });
        }
      }

      cssReplacements.forEach(({ rawMatch, virtualContent }) => {
        doc = doc.replace(rawMatch, virtualContent);
      });

      return doc;
    }

    let doc = rawHtml;

    const headInsert = `
    ${consoleHookScript}
    <!-- React & ReactDOM Dev CDN -->
    <script src="https://unpkg.com/react@18/umd/react.development.js" crossorigin></script>
    <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js" crossorigin></script>
    
    <!-- Babel Standalone compiler -->
    <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>

    <!-- Tailwind CSS Play CDN -->
    <script src="https://cdn.tailwindcss.com"></script>

    <style>
      ${rawCss}
    </style>
    `;

    if (doc.includes('</head>')) {
      doc = doc.replace('</head>', `${headInsert}</head>`);
    } else if (doc.includes('<head>')) {
      doc = doc.replace('<head>', `<head>${headInsert}`);
    } else {
      doc = headInsert + doc;
    }

    doc = doc.replace(/<script\b[^>]*src=["']\.\/App\.jsx["'][^>]*>([\s\S]*?)<\/script>/gi, '');
    doc = doc.replace(/<script\b[^>]*src=["']App\.jsx["'][^>]*>([\s\S]*?)<\/script>/gi, '');
    doc = doc.replace(/<script\b[^>]*src=["']\.\/main\.jsx["'][^>]*>([\s\S]*?)<\/script>/gi, '');
    doc = doc.replace(/<script\b[^>]*src=["']main\.jsx["'][^>]*>([\s\S]*?)<\/script>/gi, '');

    doc = doc.replace(/<link\b[^>]*href=["'][^"']*styles\.css["'][^>]*>/gi, '');

    const loaderScript = `
    <script>
      window.__VFS_FILES__ = ${JSON.stringify(debouncedFiles).replace(/</g, '\\u003c')};

      (function() {
        const modules = {};
        let isStarted = false;

        function require(name) {
          let key = name;
          if (key.startsWith('./')) {
            key = key.substring(2);
          }

          let resolvedKey = key;
          const vfs = window.__VFS_FILES__ || {};

          if (vfs[resolvedKey] === undefined) {
            if (vfs[key + '.jsx'] !== undefined) resolvedKey = key + '.jsx';
            else if (vfs[key + '.js'] !== undefined) resolvedKey = key + '.js';
            else if (vfs[key + '.tsx'] !== undefined) resolvedKey = key + '.tsx';
            else if (vfs[key + '.ts'] !== undefined) resolvedKey = key + '.ts';
          }

          if (resolvedKey === 'react') {
            return window.React;
          }
          if (resolvedKey === 'react-dom' || resolvedKey === 'react-dom/client') {
            return window.ReactDOM;
          }

          if (vfs[resolvedKey] !== undefined) {
            if (!modules[resolvedKey]) {
              const mod = { exports: {} };
              modules[resolvedKey] = mod;

              try {
                const rawCode = vfs[resolvedKey];
                
                if (!rawCode || rawCode.trim() === '') {
                  return mod.exports;
                }

                const compiled = Babel.transform(rawCode, {
                  presets: ['react', ['env', { modules: 'commonjs' }]],
                  filename: resolvedKey
                }).code;

                const factory = new Function('require', 'exports', 'module', compiled);
                factory(require, mod.exports, mod);
              } catch (err) {
                displayError(resolvedKey, err);
                throw err;
              }
            }
            return modules[resolvedKey].exports;
          }

          throw new Error('Module not found: "' + name + '"');
        }

        function displayError(filename, err) {
          if (document.getElementById('compilation-error-screen')) return;
          
          const errorDiv = document.createElement('div');
          errorDiv.id = 'compilation-error-screen';
          errorDiv.style.position = 'fixed';
          errorDiv.style.top = '0';
          errorDiv.style.left = '0';
          errorDiv.style.width = '100%';
          errorDiv.style.height = '100%';
          errorDiv.style.background = '#991b1b';
          errorDiv.style.color = '#fee2e2';
          errorDiv.style.padding = '24px';
          errorDiv.style.fontFamily = 'monospace';
          errorDiv.style.fontSize = '14px';
          errorDiv.style.lineHeight = '1.6';
          errorDiv.style.overflow = 'auto';
          errorDiv.style.zIndex = '999999';
          
          errorDiv.innerHTML = '<h2>&#9888; <strong>Compilation Error</strong> in <strong>' + filename + '</strong></h2>' +
            '<p style="margin-top: 8px; color: #fca5a5;">Your React runtime crashed during module compilation.</p>' +
            '<pre style="margin-top: 16px; background: #7f1d1d; padding: 18px; border-radius: 8px; border: 1px solid #ef4444; color: #fff; overflow-x: auto; white-space: pre-wrap; word-wrap: break-word;">' + err.toString() + '</pre>';
          document.body.appendChild(errorDiv);
        }

        function startApp() {
          if (isStarted) return;
          isStarted = true;

          try {
            const vfs = window.__VFS_FILES__ || {};
            const appCode = vfs['App.jsx'] || vfs['App.js'] || '';
            
            if (!appCode || appCode.trim() === '') {
              const rootEl = document.getElementById('root');
              if (rootEl) {
                rootEl.innerHTML = \`
                  <div style="font-family: system-ui, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; background-color: #f8fafc; color: #475569; text-align: center; padding: 24px;" dir="rtl">
                    <div style="font-size: 48px; margin-bottom: 16px;">🌱</div>
                    <h2 style="font-size: 20px; font-weight: 700; color: #1e293b; margin: 0 0 8px 0;">محرر React فارغ حالياً</h2>
                    <p style="font-size: 14px; color: #64748b; max-width: 380px; margin: 0; line-height: 1.5;">أضف كود المكون (Component) في ملف <strong>App.jsx</strong> ليعمل العرض الحي فوراً باللغة والقواعد الصحيحة.</p>
                  </div>
                \`;
              }
              return;
            }

            const appModule = require('App.jsx');
            const App = appModule.default || appModule.App || appModule;
            
            if (!App || (typeof App !== 'function' && typeof App !== 'object') || Object.keys(App).length === 0) {
              const rootEl = document.getElementById('root');
              if (rootEl) {
                rootEl.innerHTML = \`
                  <div style="font-family: system-ui, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; background-color: #fef2f2; color: #991b1b; text-align: center; padding: 24px; border: 2px solid #fee2e2; border-radius: 12px; margin: 20px;" dir="rtl">
                    <div style="font-size: 48px; margin-bottom: 16px;">⚠️</div>
                    <h2 style="font-size: 20px; font-weight: 700; color: #991b1b; margin: 0 0 8px 0;">مكون برمجيات React غير مصدّر (Missing Default Export)</h2>
                    <p style="font-size: 14px; color: #b91c1c; max-width: 450px; margin: 8px auto 0 auto; line-height: 1.5;">
                      الملف <strong>App.jsx</strong> لا يحتوي على تصدير تلقائي افتراضي. يرجى التأكد من كتابة <code>export default function App() { ... }</code> لتصدير كودك التشغيلي بنجاح.
                    </p>
                  </div>
                \`;
              }
              return;
            }

            const container = document.getElementById('root');
            if (container) {
              const root = ReactDOM.createRoot(container);
              root.render(React.createElement(App));
            }
          } catch (err) {
            displayError('App.jsx', err);
          }
        }

        if (document.readyState === 'complete' || document.readyState === 'interactive') {
          startApp();
        } else {
          window.addEventListener('DOMContentLoaded', startApp);
        }
      })();
    </script>
    `;

    if (doc.includes('</body>')) {
      doc = doc.replace('</body>', `${loaderScript}</body>`);
    } else {
      doc = doc + loaderScript;
    }

    return doc;
  };

  const errorCount = logs.filter(l => l.type === 'error').length;

  return (
    <div className="flex-1 flex flex-col bg-slate-100 h-full border-l border-slate-200" id="preview-sandbox-root">
      
      <div className="h-10 bg-white border-b border-slate-200 flex items-center justify-between px-4 select-none shrink-0" id="preview-header">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-slate-500" />
          <span className="font-semibold text-xs text-slate-700 tracking-tight">
            VFS Live Compiler ({currentTemplate === 'html-css-js' ? 'HTML / CSS / JS' : 'React / JSX'})
          </span>
        </div>

        <div className="flex items-center gap-2" id="preview-controls">
          <button
            onClick={() => setShowConsole(!showConsole)}
            title="تبديل لوحة المخرجات"
            className={`p-1 px-2.5 rounded text-xs transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer font-sans border text-right leading-none ${
              showConsole 
                ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-medium' 
                : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-600'
            }`}
            dir="rtl"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>لوحة المخرجات {errorCount > 0 ? `(${errorCount} خطأ)` : ''}</span>
          </button>

          <button
            onClick={forceRefresh}
            title="Refresh Preview Container"
            className="p-1 px-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-650 rounded text-xs transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer font-sans"
            dir="rtl"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>إعادة تحميل</span>
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col min-h-0 relative bg-slate-100" id="preview-split-container">
        <div className="flex-1 relative p-4 min-h-0" id="iframe-container">
          <iframe
            key={key}
            title="Bundled App Output"
            srcDoc={generateSrcDoc()}
            sandbox="allow-scripts allow-modals allow-same-origin"
            className="w-full h-full bg-white rounded-xl shadow-lg border border-slate-202 transition-all duration-300"
            id="sandbox-iframe"
          />
        </div>

        <div 
          className={`border-t border-slate-200 bg-slate-900 flex flex-col transition-all duration-300 overflow-hidden ${
            showConsole ? 'h-52 sm:h-64' : 'h-0 border-t-0'
          }`}
          id="custom-console-panel"
        >
          <div className="h-9 bg-slate-950 border-b border-slate-800 flex items-center justify-between px-3 shrink-0 text-slate-300 select-none" dir="rtl">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-xs font-bold font-sans text-slate-205">الكونسول المباشر (Console)</span>
              </div>
              <span className="text-[10px] px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-slate-400 rounded font-mono">
                {logs.length} سجل
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center bg-slate-900 rounded p-0.5 border border-slate-808 text-[10px] font-sans">
                <button
                  onClick={() => setFilter('all')}
                  className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${filter === 'all' ? 'bg-slate-800 text-white font-medium' : 'text-slate-400 hover:text-slate-200'}`}
                >الكل</button>
                <button
                  onClick={() => setFilter('log')}
                  className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${filter === 'log' ? 'bg-slate-800 text-slate-100 font-medium' : 'text-slate-400 hover:text-slate-200'}`}
                >سجلات</button>
                <button
                  onClick={() => setFilter('warn')}
                  className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${filter === 'warn' ? 'bg-amber-500/10 text-amber-305 font-medium' : 'text-slate-400 hover:text-slate-200'}`}
                >تحذير</button>
                <button
                  onClick={() => setFilter('error')}
                  className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${filter === 'error' ? 'bg-rose-500/10 text-rose-305 font-medium' : 'text-slate-400 hover:text-slate-200'}`}
                >أخطاء</button>
              </div>

              {/* Search Bar Input */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="بحث السجلات..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded px-2.5 py-0.5 text-[10px] text-slate-201 placeholder-slate-600 focus:outline-none focus:border-indigo-505 text-right font-sans w-24 sm:w-32"
                />
              </div>

              <div className="h-4 w-px bg-slate-800 mx-1"></div>

              <button
                onClick={() => setLogs([])}
                title="مسح السجلات"
                className="p-1 hover:bg-slate-900 rounded text-slate-400 hover:text-slate-201 transition-colors cursor-pointer flex items-center justify-center border border-transparent hover:border-slate-800"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setShowConsole(false)}
                title="تصغير اللوحة"
                className="p-1 hover:bg-slate-900 rounded text-slate-400 hover:text-slate-201 transition-colors cursor-pointer flex items-center justify-center border border-transparent hover:border-slate-800"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-1.5 font-mono text-xs select-text scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
            {getFilteredLogs().length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 text-center py-8 font-sans">
                <Terminal className="w-8 h-8 text-slate-700 mb-2" />
                <p className="text-xxs">لا توجد مخرجات لعرضها حالياً.</p>
              </div>
            ) : (
              getFilteredLogs().map((log) => {
                let logStyles = 'text-slate-300 bg-slate-900/40 border-slate-850/10';
                let IconComponent = Info;
                let iconColor = 'text-slate-500';

                if (log.type === 'info') {
                  logStyles = 'text-sky-300 bg-sky-950/20 border-sky-900/10';
                  IconComponent = Info;
                  iconColor = 'text-sky-400';
                } else if (log.type === 'warn') {
                  logStyles = 'text-amber-305 bg-amber-950/20 border-amber-900/10';
                  IconComponent = AlertTriangle;
                  iconColor = 'text-amber-500';
                } else if (log.type === 'error') {
                  logStyles = 'text-rose-300 bg-rose-955/25 border-rose-900/15 font-semibold';
                  IconComponent = AlertCircle;
                  iconColor = 'text-rose-400';
                }

                return (
                  <div 
                    key={log.id} 
                    className={`p-2 rounded border border-slate-800/20 ${logStyles} flex items-start gap-2 text-left leading-relaxed break-words`} 
                    dir="ltr"
                  >
                    <div className="flex items-center gap-1.5 shrink-0 select-none text-[10px] text-slate-505 mt-0.5">
                      <span>{log.timestamp}</span>
                      <IconComponent className={`w-3.5 h-3.5 ${iconColor}`} />
                    </div>

                    <div className="flex-1 overflow-x-auto whitespace-pre-wrap select-text text-xs tracking-tight font-sans">
                      {log.args.map((arg, idx) => (
                        <div key={idx} className="block last:mb-0">
                          {arg}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={consoleEndRef} />
          </div>
        </div>
      </div>
    </div>
  );
};
