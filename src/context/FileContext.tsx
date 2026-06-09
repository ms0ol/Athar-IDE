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
    <title>تطبيق جافاسكريبت مبسط</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body class="bg-gradient-to-br from-slate-50 to-slate-100 text-slate-800 flex items-center justify-center min-h-screen font-sans antialiased p-4">
    <div class="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl border border-slate-200 text-center transform transition duration-300 hover:shadow-2xl">
      <div class="text-5xl mb-4 animate-pulse">🚀</div>
      <h1 class="text-2xl font-bold text-slate-900 mb-2 tracking-tight">مشروع الويب التفاعلي جاهز!</h1>
      <p class="text-slate-500 text-sm leading-relaxed mb-6">
        بيئة حرة لكتابة وتجربة كود HTML و CSS و JavaScript بشكل فوري في المتصفح.
      </p>
      
      <div class="bg-slate-50 hover:bg-slate-100/50 transition border border-slate-150 rounded-2xl p-5 mb-6">
        <p class="text-slate-700 font-medium text-sm mb-3">
          العداد التفاعلي: <span id="counter" class="text-indigo-605 font-bold font-mono text-xl bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">0</span>
        </p>
        <button 
          id="btn-increment"
          class="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold text-sm rounded-xl shadow-md cursor-pointer transition-all active:scale-95 flex items-center justify-center gap-2 mx-auto"
        >
          <span>زيادة القيمة +</span>
        </button>
      </div>

      <div class="p-4 bg-amber-50/60 border border-amber-100 rounded-xl text-xs text-right space-y-1.5">
        <p class="font-bold text-amber-800 flex items-center gap-1.5 mb-1">
          <span>💡 دليل الملفات المعروضة:</span>
        </p>
        <p class="text-amber-700">
          • <code class="bg-amber-100/80 px-1 py-0.5 rounded font-mono">styles.css</code>: اكتب أنماط وتنسيقات CSS لتعديل الشكل هنا.
        </p>
        <p class="text-amber-700">
          • <code class="bg-amber-100/80 px-1 py-0.5 rounded font-mono">index.js</code>: اضف برمجياتك التفاعلية هنا للتحكم بالعناصر.
        </p>
      </div>
    </div>

    <script src="index.js"></script>
  </body>
</html>`;

const STARTER_VANILLA_CSS = `/* اكتب تنسيقات CSS الإضافية هنا */
body {
  transition: background-color 0.4s ease;
}

#btn-increment {
  box-shadow: 0 4px 6px -1px rgba(99, 102, 241, 0.2), 0 2px 4px -2px rgba(99, 102, 241, 0.1);
}`;

const STARTER_VANILLA_JS = `// برمج سلوك الصفحة التفاعلي هنا بكل سهولة!
let count = 0;
const counterEl = document.getElementById('counter');
const btnEl = document.getElementById('btn-increment');

if (btnEl && counterEl) {
  btnEl.addEventListener('click', () => {
    count += 1;
    counterEl.textContent = count;
    
    // تأثير لوني بسيط عند الضغط
    if (count % 5 === 0) {
      document.body.style.backgroundColor = '#e0e7ff';
      setTimeout(() => {
        document.body.style.backgroundColor = '';
      }, 500);
    }
  });
}`;

const STARTER_REACT_HTML = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>تطبيق ريآكت حقيقي</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body class="bg-slate-50">
    <div id="root"></div>
    <script type="module" src="App.jsx"></script>
  </body>
</html>`;

const STARTER_REACT_APP = `// تطبيق React تفاعلي متكامل جاهز للتجربة والتعديل!
import React, { useState } from 'react';

export default function App() {
  const [count, setCount] = useState(0);
  const [activeTab, setActiveTab] = useState('demo');

  const handleIncrement = () => {
    setCount(prev => prev + 1);
  };

  const handleReset = () => {
    setCount(0);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-slate-50 to-indigo-50/30 flex flex-col items-center justify-center p-6" dir="rtl">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden transform transition duration-300 hover:shadow-2xl">
        {/* هيدر التطبيق */}
        <div className="bg-indigo-600 p-6 text-white text-center relative overflow-hidden">
          <div className="absolute -right-6 -top-6 w-24 h-24 bg-indigo-500 rounded-full opacity-20"></div>
          <div className="absolute -left-6 -bottom-6 w-20 h-20 bg-indigo-400 rounded-full opacity-20"></div>
          
          <span className="text-5xl mb-2 block animate-pulse">⚛️</span>
          <h1 className="text-2xl font-bold tracking-tight">مشروع ريآكت المطور</h1>
          <p className="text-indigo-100 text-xs mt-1">تعديل حي وتحديث فوري للمكونات</p>
        </div>

        {/* المظهر الاختياري للتبديل */}
        <div className="flex border-b border-slate-100 text-sm">
          <button 
            onClick={() => setActiveTab('demo')}
            className={\`flex-1 py-3 text-center font-medium transition cursor-pointer \${
              activeTab === 'demo' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-500 hover:text-slate-700'
            }\`}
          >
            عداد تفاعلي
          </button>
          <button 
            onClick={() => setActiveTab('info')}
            className={\`flex-1 py-3 text-center font-medium transition cursor-pointer \${
              activeTab === 'info' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-500 hover:text-slate-700'
            }\`}
          >
            عن React البيئة
          </button>
        </div>

        {/* المحتوى الداخلي */}
        <div className="p-6">
          {activeTab === 'demo' ? (
            <div className="space-y-5 text-center">
              <p className="text-slate-600 text-sm leading-relaxed">
                اضغط على الزر أدناه لتجربة تحديث الحالة المستمرة (React State) والتفاعل الفوري المدمج.
              </p>
              
              <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 flex flex-col items-center justify-center gap-3">
                <span className="text-slate-500 text-xs font-mono uppercase">قيمة العداد الحالية</span>
                <span className="text-4xl font-extrabold text-indigo-600 font-mono tracking-wider">{count}</span>
                
                <div className="flex gap-2 w-full mt-2">
                  <button 
                    onClick={handleIncrement}
                    className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-850 text-white font-semibold text-sm rounded-xl shadow-md cursor-pointer transition-all active:scale-95"
                  >
                    إضافة +1
                  </button>
                  <button 
                    onClick={handleReset}
                    className="px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-705 font-medium text-sm rounded-xl cursor-pointer transition-all active:scale-95"
                  >
                    تصفير
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-right">
              <h3 className="text-slate-800 font-bold text-sm">💡 كيف يعمل المحرر؟</h3>
              <ul className="text-xs text-slate-600 list-disc list-inside space-y-2 leading-relaxed">
                <li>يتم ترجمة مكونات JSX ومستلزمات ES6 في المتصفح تلقائياً عبر Babel Compiler.</li>
                <li>تصدير المكون <strong>export default</strong> يسمح للتطبيق بحقنه وتحديث الواجهة مباشرة.</li>
                <li>استخدم مكتبات مثل <code>react</code> و <code>react-dom</code> بشكل مباشر للبرمجة.</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}`;

const STARTER_REACT_CSS = `/* يمكنك كتابة تنسيقات CSS هنا */`;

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

  const createFile = (path: string) => {
    let trimmed = path.trim();
    if (!trimmed) return;

    // Check if filename contains a valid extension
    const hasValidExtension = /\.(html|css|js|jsx|ts|tsx|json)$/i.test(trimmed);
    if (!hasValidExtension) {
      trimmed = trimmed + '.js'; // append .js by default if no valid extension
    }
    const finalPath = trimmed;

    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === currentProjectId) {
          if (p.files[finalPath] !== undefined) {
            return p; // Prevent override
          }
          return {
            ...p,
            files: {
              ...p.files,
              [finalPath]: '',
            },
            activeFile: finalPath,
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
