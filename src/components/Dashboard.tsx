import React, { useState, useEffect } from 'react';
import { useFileContext, Project } from '../context/FileContext';
import { Code2, Plus, Trash2, Layout, Calendar, ChevronRight, Sparkles, FolderKanban } from 'lucide-react';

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
          <div className="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20 border border-indigo-500/20">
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
            {/* Input Name field - Enforced base text (16px) on Mobile to completely avoid browser zooming */}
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

            {/* Selector Radio buttons - using minimum 16px heights to remain touch zoom isolated */}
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
