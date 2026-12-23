import React from 'react';
import ReactDOM from 'react-dom/client';
// Estilos gerais antes do App: os de cada componente vêm depois e podem ajustar .btn etc.
import 'lenis/dist/lenis.css';
import './styles/tokens.css';
import './styles/global.css';
import App from './App';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
