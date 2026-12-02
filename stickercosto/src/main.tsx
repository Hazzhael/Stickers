import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if (
  typeof window !== 'undefined' &&
  window.location.protocol.startsWith('http') &&
  !window.electronAPI?.isElectron &&
  'serviceWorker' in navigator
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Ignore SW registration failures in restricted contexts
    });
  });
}

createRoot(document.getElementById('root')!).render(<App />);
