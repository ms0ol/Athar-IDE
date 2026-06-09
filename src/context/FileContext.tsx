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

export interface FileConflict {
  path: string;
  content: string;
  onConfirm: () => void;
  onCancel?: () => void;
}

interface FileContextType {
  projects: Project[];
  currentProjectId: string | null;
  setCurrentProjectId: (id: string | null) => void;
  createProject: (name: string, template: 'html-css-js' | 'react') => void;
  deleteProject: (id: string) => void;
  projectError: string | null;
  setProjectError: (error: string | null) => void;
  
  // Code Workspace APIs (bound to current selected project)
  files: FileSystem;
  activeFile: string;
  setActiveFile: (path: string) => void;
  updateFileContent: (path: string, newContent: string) => void;
  createFile: (path: string) => void;
  createFileWithContent: (path: string, content: string, force?: boolean) => void;
  deleteFile: (path: string) => void;
  createFolder: (path: string) => void;
  deleteFolder: (folderPath: string) => void;
  currentTemplate: 'html-css-js' | 'react' | null;

  // Conflict state management
  conflict: FileConflict | null;
  setConflict: (conflict: FileConflict | null) => void;

  // Theme management for the Code Editor
  editorTheme: string;
  setEditorTheme: (theme: string) => void;
}

const LOCAL_STORAGE_KEY_PROJECTS = 'web_ide_multiprojects_v2';
const LOCAL_STORAGE_KEY_CURRENT_PROJECT_ID = 'web_ide_current_project_id_v2';

const FileContext = createContext<FileContextType | undefined>(undefined);

const STARTER_VANILLA_HTML = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>تطبيق جديد</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <div id="app"></div>
    <script src="index.js"></script>
  </body>
</html>`;

const STARTER_VANILLA_CSS = ``;

const STARTER_VANILLA_JS = ``;

const STARTER_REACT_HTML = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>تطبيق ريآكت جديد</title>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`;

const STARTER_REACT_MAIN = `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`;

const STARTER_REACT_APP = `import React from 'react';

export default function App() {
  return (
    <div className="p-6">
      <h1 className="text-xl font-bold">تطبيق ويب جديد</h1>
    </div>
  );
}`;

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

  const [projectError, setProjectError] = useState<string | null>(null);
  const [conflict, setConflict] = useState<FileConflict | null>(null);

  const [editorTheme, setEditorThemeState] = useState<string>(() => {
    try {
      return localStorage.getItem('web_ide_editor_theme') || 'vscodeDark';
    } catch {
      return 'vscodeDark';
    }
  });

  const setEditorTheme = (theme: string) => {
    setEditorThemeState(theme);
    try {
      localStorage.setItem('web_ide_editor_theme', theme);
    } catch (e) {
      console.error('Failed to save theme to localStorage', e);
    }
  };

  // Persist projects list to localStorage with a 1000ms debounce
  useEffect(() => {
    const handler = setTimeout(() => {
      localStorage.setItem(LOCAL_STORAGE_KEY_PROJECTS, JSON.stringify(projects));
    }, 1000);

    return () => {
      clearTimeout(handler);
    };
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
    const trimmedName = name.trim();
    if (!trimmedName) {
      setProjectError('يرجى إدخال اسم المشروع أولاً');
      return;
    }

    // Refuse duplicate project names case-insensitively
    const isDuplicate = projects.some(
      (p) => p.name.trim().toLowerCase() === trimmedName.toLowerCase()
    );

    if (isDuplicate) {
      setProjectError('يوجد مشروع برقم أو اسم مشابه بالفعل! يرجى اختيار اسم فريد.');
      return;
    }

    setProjectError(null);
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
        'main.tsx': STARTER_REACT_MAIN,
        'App.jsx': STARTER_REACT_APP,
        'styles.css': STARTER_REACT_CSS,
      };
      initialActive = 'App.jsx'; // focus the main component first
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

  const createFileWithContent = (path: string, content: string = '', force: boolean = false) => {
    let trimmed = path.trim();
    if (!trimmed) return;

    const isFolderPlaceholder = trimmed.endsWith('/');
    if (!isFolderPlaceholder) {
      // Check if filename contains a valid extension
      const hasValidExtension = /\.(html|css|js|jsx|ts|tsx|json)$/i.test(trimmed);
      if (!hasValidExtension) {
        trimmed = trimmed + '.js'; // append .js by default if no extension is given
      }
    }
    const finalPath = trimmed;

    // Trigger conflict if file already exists at the target path, not forcing overwrite
    if (!force && files[finalPath] !== undefined) {
      setConflict({
        path: finalPath,
        content: content,
        onConfirm: () => {
          updateFileContent(finalPath, content);
          if (!isFolderPlaceholder) {
            setActiveFile(finalPath);
          }
          setConflict(null);
        },
        onCancel: () => {
          setConflict(null);
        },
      });
      return;
    }

    // Otherwise, create/write it directly
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === currentProjectId) {
          const updatedFiles = {
            ...p.files,
            [finalPath]: content,
          };
          return {
            ...p,
            files: updatedFiles,
            activeFile: isFolderPlaceholder ? p.activeFile : finalPath,
          };
        }
        return p;
      })
    );
  };

  const createFile = (path: string) => {
    createFileWithContent(path, '', false);
  };

  const createFolder = (path: string) => {
    let trimmed = path.trim();
    if (!trimmed) return;
    if (!trimmed.endsWith('/')) {
      trimmed = trimmed + '/';
    }
    createFileWithContent(trimmed, '', false);
  };

  const deleteFile = (path: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === currentProjectId) {
          const updatedFiles = { ...p.files };
          delete updatedFiles[path];

          let nextActive = p.activeFile;
          if (p.activeFile === path) {
            const keys = Object.keys(updatedFiles).filter((k) => !k.endsWith('/'));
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

  const deleteFolder = (folderPath: string) => {
    let trimmed = folderPath.trim();
    if (!trimmed.endsWith('/')) {
      trimmed = trimmed + '/';
    }
    const finalFolderPath = trimmed;

    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === currentProjectId) {
          const updatedFiles = { ...p.files };
          let activeFileDeleted = false;

          Object.keys(updatedFiles).forEach((filePath) => {
            if (filePath.startsWith(finalFolderPath)) {
              delete updatedFiles[filePath];
              if (p.activeFile === filePath) {
                activeFileDeleted = true;
              }
            }
          });

          let nextActive = p.activeFile;
          if (activeFileDeleted) {
            const keys = Object.keys(updatedFiles).filter((k) => !k.endsWith('/'));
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
        projectError,
        setProjectError,
        files,
        activeFile,
        setActiveFile,
        updateFileContent,
        createFile,
        createFileWithContent,
        deleteFile,
        createFolder,
        deleteFolder,
        currentTemplate,
        conflict,
        setConflict,
        editorTheme,
        setEditorTheme,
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
