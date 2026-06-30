import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { VisibilityProvider } from './providers/VisibilityProvider';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    {/* El provider controla mostrar/ocultar la UI (action 'setVisible'). */}
    <VisibilityProvider>
      <App />
    </VisibilityProvider>
  </React.StrictMode>,
);
