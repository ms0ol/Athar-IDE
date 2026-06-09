import React, { createContext, useContext, useState, useEffect } from 'react';

export interface FileSystem {
  [path: string]: string;
}

export interface Project {
  id: string;
  name: string;
  template: 'html-css-js' | 'react';
  createdAt: string;
  files: FileSystem;
  activeFile: string;
}

interface FileContextType {
  projects: Project[];
  currentProjectId: string | null;
  setCurrentProjectId: (id: string | null) => void;
  createProject: (name: string, template: 'html-css-js' | 'react') => void;
  deleteProject: (id: string) => void;
  
  // Code Workspace APIs (bound to current selected project)
  files: FileSystem;
  activeFile: string;
  setActiveFile: (path: string) => void;
  updateFileContent: (path: string, newContent: string) => void;
  createFile: (path: string) => void;
  deleteFile: (path: string) => void;
  currentTemplate: 'html-css-js' | 'react' | null;
}

const LOCAL_STORAGE_KEY_PROJECTS = 'web_ide_multiprojects_v2';
const LOCAL_STORAGE_KEY_CURRENT_PROJECT_ID = 'web_ide_current_project_id_v2';

const FileContext = createContext<FileContextType | undefined>(undefined);

const STARTER_VANILLA_HTML = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>مشروع جديد</title>
    <!-- لربط الأنماط والسكربت المحفوظين كملفات فارغة -->
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body class="bg-slate-100 text-slate-800 flex items-center justify-center min-h-screen font-sans">
    <div class="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl text-center border border-slate-200">
      <div class="text-4xl mb-4">🚀</div>
      <h1 class="text-2xl font-bold text-slate-900 mb-2">مشروع HTML/CSS/JS جاهز!</h1>
      <p class="text-slate-500 text-sm leading-relaxed">
        الآن، يمكنك البدء في تجربة المحرر بكتابة الأكواد الخاصة بك وحقنها فوراً.
      </p>
      
      <div class="mt-6 p-4 bg-slate-50 border border-slate-150 rounded-xl text-xs text-right">
        <p class="font-bold text-slate-700 mb-1">💡 ملاحظة للتشغيل:</p>
        <p class="text-slate-600">
          • ملف <code class="bg-slate-200 px-1 py-0.5 rounded font-mono">styles.css</code> فارغ لتكتب فيه تنسيقاتك الخاصة.
        </p>
        <p class="text-slate-600 mt-1">
          • ملف <code class="bg-slate-200 px-1 py-0.5 rounded font-mono">index.js</code> فارغ لتكتب فيه برمجياتك التفاعلية.
        </p>
      </div>
    </div>

    <script src="index.js"></script>
  </body>
</html>`;

const STARTER_VANILLA_CSS = ``;

const STARTER_VANILLA_JS = ``;

const STARTER_REACT_HTML = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>مشروع ريآكت جديد</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body class="bg-slate-50">
    <div id="root"></div>
    <script type="module" src="App.jsx"></script>
  </body>
</html>`;

const STARTER_REACT_APP = ``;

const STARTER_REACT_CSS = ``;

export const FileProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY_PROJECTS);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed to parse projects from localStorage', e);
    }
    return []; // Empty list initially triggers dashboard with template selectors
  });

  const [currentProjectId, setCurrentProjectId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(LOCAL_STORAGE_KEY_CURRENT_PROJECT_ID);
    } catch {
      return null;
    }
  });

  // Persist projects list to localStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PROJECTS, JSON.stringify(projects));
  }, [projects]);

  // Persist current project ID select
  useEffect(() => {
    if (currentProjectId) {
      localStorage.setItem(LOCAL_STORAGE_KEY_CURRENT_PROJECT_ID, currentProjectId);
    } else {
      localStorage.removeItem(LOCAL_STORAGE_KEY_CURRENT_PROJECT_ID);
    }
  }, [currentProjectId]);

  // Fetch the active current project safely
  const activeProject = projects.find((p) => p.id === currentProjectId) || null;

  // Active files state mappings computed directly from activeProject
  const files: FileSystem = activeProject ? activeProject.files : {};
  const activeFile: string = activeProject ? activeProject.activeFile : '';
  const currentTemplate: 'html-css-js' | 'react' | null = activeProject ? activeProject.template : null;

  // Action methods updates safely modifying the projects lists
  const createProject = (name: string, template: 'html-css-js' | 'react') => {
    const trimmedName = name.trim() || 'New Project';
    const id = Date.now().toString() + '-' + Math.random().toString(36).substr(2, 4);

    let initialFiles: FileSystem = {};
    let initialActive = 'index.html';

    if (template === 'html-css-js') {
      initialFiles = {
        'index.html': STARTER_VANILLA_HTML,
        'styles.css': STARTER_VANILLA_CSS,
        'index.js': STARTER_VANILLA_JS,
      };
      initialActive = 'index.html';
    } else {
      initialFiles = {
        'index.html': STARTER_REACT_HTML,
        'App.jsx': STARTER_REACT_APP,
        'styles.css': STARTER_REACT_CSS,
      };
      initialActive = 'App.jsx'; // focus the main component first is cooler
    }

    const newPrj: Project = {
      id,
      name: trimmedName,
      template,
      createdAt: new Date().toISOString(),
      files: initialFiles,
      activeFile: initialActive,
    };

    setProjects((prev) => [newPrj, ...prev]);
    setCurrentProjectId(id);
  };

  const deleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    if (currentProjectId === id) {
      setCurrentProjectId(null);
    }
  };

  const setActiveFile = (path: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === currentProjectId) {
          return {
            ...p,
            activeFile: path,
          };
        }
        return p;
      })
    );
  };

  const updateFileContent = (path: string, newContent: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === currentProjectId) {
          return {
            ...p,
            files: {
              ...p.files,
              [path]: newContent,
            },
          };
        }
        return p;
      })
    );
  };

  const createFile = (path: string) => {
    const trimmed = path.trim();
    if (!trimmed) return;

    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === currentProjectId) {
          if (p.files[trimmed] !== undefined) {
            return p; // Prevent override
          }
          return {
            ...p,
            files: {
              ...p.files,
              [trimmed]: '',
            },
            activeFile: trimmed,
          };
        }
        return p;
      })
    );
  };

  const deleteFile = (path: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === currentProjectId) {
          const updatedFiles = { ...p.files };
          delete updatedFiles[path];

          let nextActive = p.activeFile;
          if (p.activeFile === path) {
            const keys = Object.keys(updatedFiles);
            if (keys.length > 0) {
              if (keys.includes('index.html')) {
                nextActive = 'index.html';
              } else if (keys.includes('App.jsx')) {
                nextActive = 'App.jsx';
              } else {
                nextActive = keys[0];
              }
            } else {
              nextActive = '';
            }
          }

          return {
            ...p,
            files: updatedFiles,
            activeFile: nextActive,
          };
        }
        return p;
      })
    );
  };

  return (
    <FileContext.Provider
      value={{
        projects,
        currentProjectId,
        setCurrentProjectId,
        createProject,
        deleteProject,
        files,
        activeFile,
        setActiveFile,
        updateFileContent,
        createFile,
        deleteFile,
        currentTemplate,
      }}
    >
      {children}
    </FileContext.Provider>
  );
};

export const useFileContext = () => {
  const context = useContext(FileContext);
  if (!context) {
    throw new Error('useFileContext must be used within a FileProvider');
  }
  return context;
};
