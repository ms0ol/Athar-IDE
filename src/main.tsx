import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Register or clean up Service Worker depending on environment mode
if ('serviceWorker' in navigator) {
  if ((import.meta as any).env.DEV) {
    // In development mode, actively unregister any existing service worker to prevent frozen local caches
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      for (const registration of registrations) {
        registration.unregister().then((success) => {
          if (success) {
            console.log('[Dev Mode] Unregistered active sandboxed Service Worker to ensure fresh updates.');
          }
        });
      }
    });
  } else {
    // In production, register the Service Worker for complete offline support
    window.addEventListener('load', () => {
      const base = window.location.pathname.endsWith('/') 
        ? window.location.pathname 
        : window.location.pathname.substring(0, window.location.pathname.lastIndexOf('/') + 1);
      const swUrl = base + 'sw.js';

      navigator.serviceWorker.register(swUrl)
        .then((registration) => {
          console.log('Service Worker registered successfully with scope:', registration.scope);
        })
        .catch((error) => {
          console.error('Service Worker registration failed:', error);
        });
    });
  }
}
