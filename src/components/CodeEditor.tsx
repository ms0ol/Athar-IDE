import React, { useRef, useState, useEffect, useCallback } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { javascript } from '@codemirror/lang-javascript';
import { useFileContext } from '../context/FileContext';
import { vscodeDark, vscodeLight, dracula, githubDark, githubLight, nord, sublime } from '../lib/themes';
import { Code2, Copy, Check, Clipboard, CheckSquare, CornerDownLeft, Info, Palette } from 'lucide-react';

const themeExtensionsMap: { [key: string]: any } = {
  vscodeDark,
  vscodeLight,
  dracula,
  githubDark,
  githubLight,
  nord,
  sublime
};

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

  // Local state value management to prevent cursor jumps and eliminate latency
  const [localValue, setLocalValue] = useState('');
  const activeFileRef = useRef(activeFile);
  const localValueRef = useRef('');
  const valueChangeTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Stable references for context values to break infinite dependency loops
  const filesRef = useRef(files);
  const updateFileContentRef = useRef(updateFileContent);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  useEffect(() => {
    updateFileContentRef.current = updateFileContent;
  }, [updateFileContent]);

  // Instantly flush current edits to context before any context switch or unmount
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

  // Synchronize local CodeMirror values on active file changes
  useEffect(() => {
    if (activeFileRef.current !== activeFile) {
      flushChangesToContext();
    }
    
    const initialText = filesRef.current[activeFile] ?? '';
    setLocalValue(initialText);
    localValueRef.current = initialText;
    activeFileRef.current = activeFile;
  }, [activeFile, flushChangesToContext]);

  // Safely externalize changes if file values are modified out-of-band by reset triggers or templates
  const activeFileContent = files[activeFile] ?? '';
  useEffect(() => {
    if (activeFileContent !== localValueRef.current) {
      setLocalValue(activeFileContent);
      localValueRef.current = activeFileContent;
    }
  }, [activeFileContent]);

  // Handle teardown flushes on component unmount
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

    // Debounce state propagation to parent context context (keeps typing snappy)
    valueChangeTimerRef.current = setTimeout(() => {
      if (activeFileRef.current) {
        updateFileContent(activeFileRef.current, value);
      }
    }, 250);
  };

  // Selection actions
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
      
      // Keep focused so the virtual/mobile keyboard remains active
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
      
      {/* Dynamic Overwrite Confirmation Dialog Modal */}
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

      {/* Tab bar header */}
      <div className="h-10 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 select-none shrink-0" id="editor-header">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-950 border-t-2 border-indigo-500 rounded-t text-xs font-mono text-slate-200" key={activeFile}>
            <span className="text-indigo-400 font-bold">&#8226;</span>
            <span className="truncate max-w-40">{activeFile}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 text-xs font-mono text-slate-500 pr-2">
          {/* Elegant theme selector dropdown */}
          <div className="flex items-center gap-1 bg-slate-950 border border-slate-850 px-2 py-0.5 rounded text-xxs text-slate-400">
            <Palette className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <select
              value={editorTheme}
              onChange={(e) => setEditorTheme(e.target.value)}
              className="bg-transparent border-none text-slate-300 font-sans cursor-pointer focus:outline-none focus:ring-0 text-xxs outline-none pr-1"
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

      {/* Touch Assist Mobile Bar */}
      <div className="bg-slate-900/90 border-b border-slate-800 px-3 py-2 flex items-center justify-between gap-2 overflow-x-auto select-none shrink-0 w-full" id="mobile-clipboard-bar" dir="rtl">
        <div className="flex items-center gap-1.5 font-sans">
          {/* Select all */}
          <button
            onClick={handleSelectAll}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-indigo-600/10 hover:bg-indigo-600/20 active:scale-95 text-indigo-400 border border-indigo-500/20 rounded-lg text-xs transition-all cursor-pointer font-medium"
          >
            <CheckSquare className="w-3.5 h-3.5 text-indigo-400" />
            <span>تحديد الكل</span>
          </button>

          {/* Copy */}
          <button
            onClick={handleCopy}
            className={`flex items-center gap-1 px-2.5 py-1.5 active:scale-95 border rounded-lg text-xs transition-all cursor-pointer font-medium ${
              copied 
                ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400' 
                : 'bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-500/20'
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-indigo-400" />}
            <span>{copied ? 'تم نسخ الكود!' : 'نسخ'}</span>
          </button>

          {/* Paste */}
          <button
            onClick={handlePaste}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-indigo-600/10 hover:bg-indigo-600/20 active:scale-95 text-indigo-400 border border-indigo-500/20 rounded-lg text-xs transition-all cursor-pointer font-medium"
          >
            <Clipboard className="w-3.5 h-3.5 text-indigo-400" />
            <span>لصق</span>
          </button>
        </div>

        <div className="text-xxxs font-mono text-slate-500 flex items-center gap-1 bg-slate-950 px-2 py-1 rounded">
          <Info className="w-3 h-3 text-indigo-500" />
          <span>مساعد اللمس للهاتف</span>
        </div>
      </div>

      {/* Replit-style Scrollable Keyboard Symbol Strip */}
      <div className="bg-slate-900 border-b border-slate-800/80 px-3 py-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth shrink-0 w-full animate-fade-in" id="keyboard-accessory-strip" style={{ direction: 'ltr' }}>
        {['Tab', '{', '}', '(', ')', '[', ']', '<', '>', '/', ';', '"', "'"].map((sym) => (
          <button
            key={sym}
            onClick={() => handleInsertSymbol(sym)}
            className="flex-shrink-0 h-8 min-w-[34px] px-2 bg-slate-800 hover:bg-slate-705 active:bg-indigo-600 active:text-white border border-slate-700/50 rounded-lg text-slate-200 font-mono text-xs font-semibold transition-all active:scale-95 cursor-pointer flex items-center justify-center shadow-sm"
          >
            {sym}
          </button>
        ))}
      </div>

      {/* CodeMirror 6 Container (set direction as left-to-right (ltr) for source coding precision) */}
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

      {/* Fallback Paste Helper Dialog Modal for Mobile iframe/WebView contexts */}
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
              className="w-full h-36 bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 font-mono placeholder-slate-700 focus:outline-none focus:border-indigo-500 overflow-y-auto"
              dir="rtl"
            />

            <div className="flex items-center gap-2 justify-end">
              <button
                onClick={() => setShowPasteModal(false)}
                className="px-4 py-2 bg-slate-950 border border-slate-850 text-slate-400 font-medium text-xs rounded-xl cursor-pointer"
              >
                إلغاء
              </button>
              <button
                onClick={injectPastedCode}
                className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl cursor-pointer shadow-lg shadow-indigo-600/10"
              >
                <CornerDownLeft className="w-3.5 h-3.5" />
                <span>حقن الكود في المحرر</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* CSS overrides customized to ensure CodeMirror wrapper fits correctly, with enhanced selection contrast & line highlights */}
      <style>{`
        .custom-codemirror-style .cm-editor {
          height: 100% !important;
        }
        .custom-codemirror-style .cm-scroller {
          font-family: var(--font-mono), ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace !important;
          font-size: 14px !important;
        }
        
        /* Requirement 3: Very subtle slate tone active line highlight */
        .custom-codemirror-style .cm-activeLine,
        .custom-codemirror-style .cm-activeLineGutter {
          background-color: rgba(148, 163, 184, 0.08) !important;
        }

        /* Requirement 3: Vibrant clearly opaque neon-blue selection highlight to support easy mobile handles selection */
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
