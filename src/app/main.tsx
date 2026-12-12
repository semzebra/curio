import '@fontsource/andika/latin-400.css';
import '@fontsource/andika/latin-700.css';
import '@fontsource/andika/latin-ext-400.css';
import '@fontsource/andika/latin-ext-700.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { watchErrors } from '../data/errors';
import { registerServiceWorker } from '../pwa/status';
import './theme.css';
import { App } from './App';

// o aviso de navegador antigo (index.html) já foi mostrado: não tenta montar o app
if (!(window as { curioNavegadorAntigo?: boolean }).curioNavegadorAntigo) start();

function start() {
  watchErrors();
  registerServiceWorker();
  // pede ao navegador para não apagar os dados quando faltar espaço
  void navigator.storage?.persist?.();

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
