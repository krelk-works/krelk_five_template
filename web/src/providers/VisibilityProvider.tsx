import React, { createContext, useContext, useEffect, useState } from 'react';
import { useNuiEvent } from '../hooks/useNuiEvent';
import { fetchNui } from '../utils/fetchNui';
import { isEnvBrowser } from '../utils/misc';

// ╔══════════════════════════════════════════════════════════════════╗
// ║  VisibilityProvider — controla si la UI se muestra u oculta         ║
// ╠══════════════════════════════════════════════════════════════════╣
// ║  Lua manda  { action='setVisible', data=true/false }  para abrir    ║
// ║  o cerrar. Aquí también gestionamos cerrar con ESC.                 ║
// ╚══════════════════════════════════════════════════════════════════╝

interface VisibilityProviderValue {
  visible: boolean;
  setVisible: (visible: boolean) => void;
}

const VisibilityCtx = createContext<VisibilityProviderValue | null>(null);

export const VisibilityProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [visible, setVisible] = useState(false);

  // EJEMPLO useNuiEvent: Lua abre/cierra la UI.
  useNuiEvent<boolean>('setVisible', setVisible);

  // Cerrar con ESC: avisamos a Lua (fetchNui) para que libere el foco.
  useEffect(() => {
    if (!visible) return;

    const keyHandler = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (isEnvBrowser()) {
          setVisible(false);
        } else {
          // fetchNui('hideFrame') -> RegisterNUICallback('hideFrame') en Lua,
          // que llama a SetNUIFocus(false, false) y oculta la UI.
          fetchNui('hideFrame').catch(() => setVisible(false));
        }
      }
    };

    window.addEventListener('keydown', keyHandler);
    return () => window.removeEventListener('keydown', keyHandler);
  }, [visible]);

  return (
    <VisibilityCtx.Provider value={{ visible, setVisible }}>
      {children}
    </VisibilityCtx.Provider>
  );
};

/** Hook de acceso al contexto de visibilidad. */
export const useVisibility = (): VisibilityProviderValue => {
  const ctx = useContext(VisibilityCtx);
  if (!ctx) {
    throw new Error('useVisibility debe usarse dentro de <VisibilityProvider>');
  }
  return ctx;
};
