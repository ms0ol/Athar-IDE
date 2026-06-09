import React, { useState, useEffect } from 'react';
import { useFileContext, FileSystem } from '../context/FileContext';
import { RefreshCw, Layers } from 'lucide-react';

export const Preview: React.FC = () => {
  const { files, currentTemplate } = useFileContext();
  const [debouncedFiles, setDebouncedFiles] = useState<FileSystem>(files);
  const [key, setKey] = useState(0); // For manual reload trigger

  // Debounce state update to avoid compiling on every single keypress
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedFiles(files);
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [files]);

  const forceRefresh = () => {
    setKey((prev) => prev + 1);
  };

  const generateSrcDoc = (): string => {
    const rawHtml = debouncedFiles['index.html'] || '<h1>No index.html template found</h1>';
    const rawCss = debouncedFiles['styles.css'] || '';

    // If template is pure Vanilla HTML/CSS/JS
    if (currentTemplate === 'html-css-js') {
      let doc = rawHtml;

      // 1. Inject Tailwind CDN inside the head so Tailwind CSS works natively
      const headInsert = `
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

      // 2. Loop through all existing virtual files to see if index.html contains references
      // e.g., <script src="index.js"></script> or `./index.js` or `/index.js` or custom js files!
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

      // Do individual script injections
      scriptReplacements.forEach(({ rawMatch, virtualContent }) => {
        doc = doc.replace(rawMatch, virtualContent);
      });

      // Also find any stylesheet links and replace them dynamically!
      // This is because the user might have <link rel="stylesheet" href="styles.css"> or href="./styles.css"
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

      // Do CSS injections
      cssReplacements.forEach(({ rawMatch, virtualContent }) => {
        doc = doc.replace(rawMatch, virtualContent);
      });

      return doc;
    }

    // Otherwise, compile with React Template mode (React/JSX and Babel standalone support)
    let doc = rawHtml;

    // 1. Inject React, ReactDOM, Babel, and Tailwind CDNs inside <head>
    const headInsert = `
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

    // 2. Remove their original standard React module script tags
    doc = doc.replace(/<script\b[^>]*src=["']\.\/App\.jsx["'][^>]*>([\s\S]*?)<\/script>/gi, '');
    doc = doc.replace(/<script\b[^>]*src=["']App\.jsx["'][^>]*>([\s\S]*?)<\/script>/gi, '');
    doc = doc.replace(/<script\b[^>]*src=["']\.\/main\.jsx["'][^>]*>([\s\S]*?)<\/script>/gi, '');
    doc = doc.replace(/<script\b[^>]*src=["']main\.jsx["'][^>]*>([\s\S]*?)<\/script>/gi, '');

    // Replace CSS Link tag if any
    doc = doc.replace(/<link\b[^>]*href=["'][^"']*styles\.css["'][^>]*>/gi, '');

    const loaderScript = `
    <!-- Setup virtual files context and execute compiler -->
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
                
                // If file is completely empty, return empty module exported object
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
            
            // If App.jsx is completely empty, show an elegant instruction page to user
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

  return (
    <div className="flex-1 flex flex-col bg-slate-100 h-full border-l border-slate-200" id="preview-sandbox-root">
      {/* Mini Controls Bar */}
      <div className="h-10 bg-white border-b border-slate-200 flex items-center justify-between px-4 select-none shrink-0" id="preview-header">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-slate-500" />
          <span className="font-semibold text-xs text-slate-700 tracking-tight">
            VFS Live Compiler ({currentTemplate === 'html-css-js' ? 'HTML / CSS / JS' : 'React / JSX'})
          </span>
        </div>

        <div className="flex items-center gap-2" id="preview-controls">
          <button
            onClick={forceRefresh}
            title="Refresh Preview Container"
            className="p-1 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded text-xs transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer font-sans"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reload</span>
          </button>
        </div>
      </div>

      {/* Frame Sandbox */}
      <div className="flex-1 bg-slate-50 relative p-4" id="iframe-container">
        <iframe
          key={key}
          title="Bundled App Output"
          srcDoc={generateSrcDoc()}
          sandbox="allow-scripts allow-modals allow-same-origin"
          className="w-full h-full bg-white rounded-xl shadow-lg border border-slate-200 transition-all duration-300"
          id="sandbox-iframe"
        />
      </div>
    </div>
  );
};
