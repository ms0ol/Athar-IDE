/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { FileProvider, useFileContext } from './context/FileContext';
import { FileTree } from './components/FileTree';
import { CodeEditor } from './components/CodeEditor';
import { Preview } from './components/Preview';
import { Dashboard } from './components/Dashboard';
import { Code2, ArrowLeft, FolderOpen, Eye, Edit3, Cpu, Download } from 'lucide-react';
import JSZip from 'jszip';

function AppContent() {
  const { currentProjectId, setCurrentProjectId, projects } = useFileContext();
  const [showSidebar, setShowSidebar] = useState(true);
  const [showEditor, setShowEditor] = useState(true);
  const [showPreview, setShowPreview] = useState(true);

  const activeProject = projects.find(p => p.id === currentProjectId);

  const handleDownloadZip = async () => {
    if (!activeProject) return;
    
    try {
      const zip = new JSZip();
      
      // Add files to zip
      Object.entries(activeProject.files).forEach(([filename, content]) => {
        zip.file(filename, content as string);
      });
      
      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = url;
      const sanitizedName = activeProject.name.trim().replace(/\s+/g, '_') || 'project';
      link.download = `${sanitizedName}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to generate zip:', error);
      alert('حدث خطأ أثناء تحميل ملف الـ ZIP.');
    }
  };

  // Automatically hide sidebar and preview on very narrow screens/mobile initially to focus on code
  useEffect(() => {
    if (currentProjectId) {
      const handleResize = () => {
        if (window.innerWidth < 768) {
          // On mobile, default to just editor to prevent initial clutter
          setShowSidebar(false);
          setShowPreview(false);
          setShowEditor(true);
        } else {
          setShowSidebar(true);
          setShowEditor(true);
          setShowPreview(true);
        }
      };

      // Run once on load/switch
      handleResize();
    }
  }, [currentProjectId]);

  const toggleSidebar = () => setShowSidebar(!showSidebar);
  const toggleEditor = () => {
    if (showEditor && !showPreview) {
      // Prevent closing both editor and preview
      setShowPreview(true);
    }
    setShowEditor(!showEditor);
  };
  const togglePreview = () => {
    if (showPreview && !showEditor) {
      // Prevent closing both editor and preview
      setShowEditor(true);
    }
    setShowPreview(!showPreview);
  };

  // If no project is currently selected, render the Dashboard Overview
  if (!currentProjectId || !activeProject) {
    return <Dashboard />;
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden font-sans" id="web-ide-global-root">
      
      {/* Global Navigation Header with Back to Projects option */}
      <header className="h-14 bg-slate-900 border-b border-slate-850 flex items-center justify-between px-3 sm:px-6 select-none shrink-0" id="ide-top-header">
        <div className="flex items-center gap-3">
          {/* Back button to go back to Projects Dashboard */}
          <button
            onClick={() => setCurrentProjectId(null)}
            title="الرجوع إلى لوحة التحكم والمشاريع"
            className="p-1 px-2 bg-slate-950 border border-slate-805 hover:bg-slate-890 rounded-lg text-xs font-sans text-slate-300 flex items-center gap-1 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-indigo-400" />
            <span className="hidden sm:inline">لوحة التحكم</span>
          </button>

          <div className="h-0.5 w-4 bg-slate-800 rotate-90 hidden sm:block"></div>

          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-indigo-600 rounded flex items-center justify-center">
              <Code2 className="w-4.5 h-4.5 text-white" />
            </div>
            <div className="max-w-[120px] sm:max-w-xs truncate">
              <h1 className="text-xs sm:text-sm font-bold text-slate-100 tracking-tight leading-none truncate">
                {activeProject.name}
              </h1>
              <span className="text-xxs text-slate-400 font-mono">
                {activeProject.template === 'html-css-js' ? 'HTML / CSS / JS' : 'React App'}
              </span>
            </div>
          </div>
        </div>

        {/* Core Panel Toggles (Optimized layout buttons) */}
        <div className="flex items-center bg-slate-950/80 p-1 rounded-lg border border-slate-800 gap-1" id="workspace-layout-toggles">
          <button
            onClick={toggleSidebar}
            id="toggle-sidebar-btn"
            title="تبديل المستعرض"
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-mono transition-all cursor-pointer ${
              showSidebar 
                ? 'bg-indigo-650 text-white font-medium shadow' 
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span className="hidden md:inline">الملفات</span>
          </button>

          <button
            onClick={toggleEditor}
            id="toggle-editor-btn"
            title="تبديل محرر الكود"
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-mono transition-all cursor-pointer ${
              showEditor 
                ? 'bg-indigo-650 text-white font-medium shadow' 
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span className="hidden md:inline">المحرر</span>
          </button>

          <button
            onClick={togglePreview}
            id="toggle-preview-btn"
            title="تبديل العرض المباشر"
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-mono transition-all cursor-pointer ${
              showPreview 
                ? 'bg-indigo-650 text-white font-medium shadow' 
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden md:inline">العرض</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Export Project ZIP download button */}
          <button
            onClick={handleDownloadZip}
            title="تنزيل المشروع بالكامل كملف ZIP"
            className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 bg-indigo-600 hover:bg-indigo-500 active:scale-95 border border-indigo-505 rounded-lg text-xs font-sans font-semibold text-white cursor-pointer transition-all shadow-md shadow-indigo-650/10"
            id="download-zip-btn"
          >
            <Download className="w-3.5 h-3.5 text-white" />
            <span className="hidden sm:inline">تنزيل ZIP</span>
          </button>

          <div className="hidden xl:flex items-center gap-1 text-slate-400 text-xs font-mono bg-slate-950/60 px-3 py-1.5 rounded-md border border-slate-850">
            <Cpu className="w-3.5 h-3.5 text-indigo-400" />
            <span>الوضع: </span>
            <span className="text-emerald-405 font-bold">الحي</span>
          </div>
        </div>
      </header>

      {/* Workspace Layout */}
      <div className="flex-1 flex overflow-hidden min-h-0 relative" id="ide-workspace-body">
        {/* Left Panel: Virtual Files Explorer */}
        {showSidebar && (
          <div className="shrink-0 h-full max-w-[280px] w-64 md:w-68 z-10" id="file-tree-container">
            <FileTree />
          </div>
        )}

        {/* Core Panel: Responsive layout customized dynamically by toggle flags */}
        <main 
          className="flex-1 flex flex-col md:flex-row overflow-hidden min-w-0 h-full bg-slate-950" 
          id="ide-editor-preview-split"
        >
          {/* Editor Pane (takes up space conditionally) */}
          {showEditor && (
            <div 
              className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
                showPreview 
                  ? 'h-1/2 md:h-full md:w-1/2 border-b md:border-b-0 md:border-r border-slate-850' 
                  : 'h-full w-full'
              }`} 
              id="editor-pane"
            >
              <CodeEditor />
            </div>
          )}

          {/* Live Render Output Pane (takes up space conditionally) */}
          {showPreview && (
            <div 
              className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
                showEditor 
                  ? 'h-1/2 md:h-full md:w-1/2' 
                  : 'h-full w-full'
              }`} 
              id="preview-pane"
            >
              <Preview />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <FileProvider>
      <AppContent />
    </FileProvider>
  );
}
