import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';
import { applyTheme } from './lib/theme';

applyTheme();

// Après une mise à jour, un écran chargé à la demande peut ne plus exister sur le serveur : on recharge l'app une fois au lieu d'afficher un écran vide.
window.addEventListener('vite:preloadError', (event) => {
  try { if (sessionStorage.getItem('my30-reload') === '1') return; sessionStorage.setItem('my30-reload', '1'); } catch { /* stockage indisponible */ }
  event.preventDefault();
  window.location.reload();
});
window.addEventListener('load', () => setTimeout(() => { try { sessionStorage.removeItem('my30-reload'); } catch { /* stockage indisponible */ } }, 10_000));

ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
