import React, { useRef, useState } from 'react';
import MonacoEditor from '@monaco-editor/react';
import { useFileContext } from '../context/FileContext';
import { Code2, Copy, Check, Clipboard, CheckSquare, CornerDownLeft, Info } from 'lucide-react';

export const CodeEditor: React.FC = () => {
  const { files, activeFile, updateFileContent } = useFileContext();
  const editorRef = useRef<any>(null);
  const [copied, setCopied] = useState(false);
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pasteInput, setPasteInput] = useState('');

  const getLanguageFromFilename = (fileName: string): string => {
    if (fileName.endsWith('.html')) return 'html';
    if (fileName.endsWith('.css')) return 'css';
    if (fileName.endsWith('.js') || fileName.endsWith('.jsx')) return 'javascript';
    if (fileName.endsWith('.ts') || fileName.endsWith('.tsx')) return 'typescript';
    if (fileName.endsWith('.json')) return 'json';
    return 'plaintext';
  };

  const currentCode = files[activeFile] ?? '';
  const currentLanguage = getLanguageFromFilename(activeFile);

  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined) {
      updateFileContent(activeFile, value);
    }
  };

  const handleEditorDidMount = (editor: any) => {
    editorRef.current = editor;
  };

  // 1. Select All Action
  const handleSelectAll = () => {
    if (editorRef.current) {
      editorRef.current.focus();
      const action = editorRef.current.getAction('editor.action.selectAll');
      if (action) {
        try {
          action.run();
        } catch (err) {
          fallbackSelectAll();
        }
      } else {
        fallbackSelectAll();
      }
    }
  };

  const fallbackSelectAll = () => {
    if (editorRef.current) {
      const model = editorRef.current.getModel();
      if (model) {
        const lineCount = model.getLineCount();
        const lastLineLength = model.getLineMaxColumn(lineCount);
        editorRef.current.setSelection({
          startLineNumber: 1,
          startColumn: 1,
          endLineNumber: lineCount,
          endColumn: lastLineLength
        });
      }
    }
  };

  // 2. Copy Action
  const handleCopy = async () => {
    if (editorRef.current) {
      editorRef.current.focus();
      const selection = editorRef.current.getSelection();
      let textToCopy = '';
      
      if (selection && !selection.isEmpty()) {
        textToCopy = editorRef.current.getModel().getValueInRange(selection);
      } else {
        textToCopy = editorRef.current.getValue();
      }

      try {
        await navigator.clipboard.writeText(textToCopy);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        // Fallback copy using hidden textarea if navigator.clipboard is blocked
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

  // 3. Paste Action
  const handlePaste = async () => {
    if (editorRef.current) {
      editorRef.current.focus();
      try {
        // Try reading using web Clipboard API
        const text = await navigator.clipboard.readText();
        if (text) {
          const selection = editorRef.current.getSelection();
          const range = new editorRef.current.constructor.Range(
            selection.startLineNumber,
            selection.startColumn,
            selection.endLineNumber,
            selection.endColumn
          );
          const op = { range: range, text: text, forceMoveMarkers: true };
          editorRef.current.executeEdits("mobile-helper-paste", [op]);
          return;
        } else {
          // If empty, open fallback input modal
          setPasteInput('');
          setShowPasteModal(true);
        }
      } catch (err) {
        // If navigator.clipboard.readText fails due to WebView block,
        // open the fallback mobile paste modal helper
        setPasteInput('');
        setShowPasteModal(true);
      }
    }
  };

  // 4. Injected Pasted Code from Modal Helper
  const injectPastedCode = () => {
    if (editorRef.current && pasteInput) {
      editorRef.current.focus();
      const selection = editorRef.current.getSelection();
      
      const range = selection 
        ? new editorRef.current.constructor.Range(
            selection.startLineNumber,
            selection.startColumn,
            selection.endLineNumber,
            selection.endColumn
          )
        : new editorRef.current.constructor.Range(1, 1, 1, 1);

      const op = {
        range: range,
        text: pasteInput,
        forceMoveMarkers: true
      };
      
      editorRef.current.executeEdits("mobile-helper-paste", [op]);
      setShowPasteModal(false);
      setPasteInput('');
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
      {/* Tab bar header */}
      <div className="h-10 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 select-none shrink-0" id="editor-header">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-950 border-t-2 border-indigo-500 rounded-t text-xs font-mono text-slate-200">
            <span className="text-indigo-400 font-bold">&#8226;</span>
            <span className="truncate max-w-40">{activeFile}</span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono text-slate-500 pr-2">
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-850 px-2 py-0.5 rounded text-xxs text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Local Sync</span>
          </div>
          <span className="capitalize">{currentLanguage}</span>
        </div>
      </div>

      {/* Touch Assist Mobile Bar */}
      <div className="bg-slate-900/90 border-b border-slate-800 px-3 py-2 flex items-center justify-between gap-2 overflow-x-auto select-none shrink-0" id="mobile-clipboard-bar" dir="rtl">
        <div className="flex items-center gap-1.5">
          {/* Select all */}
          <button
            onClick={handleSelectAll}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-indigo-600/10 hover:bg-indigo-600/20 active:scale-95 text-indigo-400 border border-indigo-500/20 rounded-lg text-xs font-sans transition-all cursor-pointer font-medium"
          >
            <CheckSquare className="w-3.5 h-3.5 text-indigo-400" />
            <span>تحديد الكل</span>
          </button>

          {/* Copy */}
          <button
            onClick={handleCopy}
            className={`flex items-center gap-1 px-2.5 py-1.5 active:scale-95 border rounded-lg text-xs font-sans transition-all cursor-pointer font-medium ${
              copied 
                ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400' 
                : 'bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-500/20'
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400 animate-pulse" /> : <Copy className="w-3.5 h-3.5 text-indigo-400" />}
            <span>{copied ? 'تم نسخ الكود!' : 'نسخ'}</span>
          </button>

          {/* Paste */}
          <button
            onClick={handlePaste}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-indigo-600/10 hover:bg-indigo-600/20 active:scale-95 text-indigo-400 border border-indigo-500/20 rounded-lg text-xs font-sans transition-all cursor-pointer font-medium"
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

      {/* Monaco Container */}
      <div className="flex-1 w-full" id="monaco-wrapper">
        <MonacoEditor
          height="100%"
          language={currentLanguage}
          theme="vs-dark"
          value={currentCode}
          onChange={handleEditorChange}
          onMount={handleEditorDidMount}
          options={{
            autoClosingBrackets: 'always',
            autoClosingQuotes: 'always',
            autoClosingTags: true,
            suggestOnTriggerCharacters: true,
            quickSuggestions: { other: true, comments: false, strings: false },
            minimap: { enabled: false },
            fontSize: typeof window !== 'undefined' && window.innerWidth < 768 ? 15 : 14,
            fontFamily: 'var(--font-mono), Menlo, Monaco, Consolas, Courier New, monospace',
            tabSize: 2,
            insertSpaces: true,
            wordWrap: 'on',
            scrollbar: {
              verticalScrollbarSize: 10,
              horizontalScrollbarSize: 10,
            },
            padding: { top: 12 },
            cursorBlinking: 'smooth',
            cursorSmoothCaretAnimation: 'on',
            lineNumbersMinChars: 3,
            lineDecorationsWidth: 8,
            selectOnLineNumbers: true, // Line number taps select full lines on mobile easily!
            // Mobile Optimization parameters
            contextmenu: typeof window !== 'undefined' && window.innerWidth >= 768, // Disable custom desktop right-click menu on mobile so native mobile clipboard popovers appear
            dragAndDrop: typeof window !== 'undefined' && window.innerWidth >= 768, // Prevent accidental text drags when touching/scrolling on mobile
            accessibilitySupport: 'on', // Forces fallback textarea input mode so touch keyboard clipboard keys "Select All", "Copy", "Paste" operate flawlessly
            selectionClipboard: true,
            fixedOverflowWidgets: true,
            unicodeHighlight: { ambiguousCharacters: false, invisibleCharacters: false }
          }}
          loading={
            <div className="h-full w-full bg-slate-950 flex flex-col items-center justify-center text-slate-500 gap-3" id="editor-loading">
              <svg className="animate-spin h-5 w-5 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span className="text-xs font-mono">Initializing Monaco editor...</span>
            </div>
          }
        />
      </div>

      {/* Fallback Paste Helper Dialog Modal for Mobile iframe/WebView contexts */}
      {showPasteModal && (
        <div className="fixed inset-0 z-[10000] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in" id="paste-helper-overlay">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-5 flex flex-col gap-4 text-right" dir="rtl">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-105 flex items-center gap-2">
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
                className="px-4 py-2 bg-slate-950 border border-slate-850 text-slate-405 font-medium text-xs rounded-xl cursor-pointer"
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

    </div>
  );
};
