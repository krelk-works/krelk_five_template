import { useEffect, useRef } from 'react';
import { noop } from '../utils/misc';

// ╔══════════════════════════════════════════════════════════════════╗
// ║  hooks/useNuiEvent.ts — escuchar mensajes de Lua -> React           ║
// ╚══════════════════════════════════════════════════════════════════╝

interface NuiMessageData<T = unknown> {
  action: string;
  data: T;
}

type NuiHandlerSignature<T> = (data: T) => void;

/**
 * Suscribe un handler a los mensajes enviados desde Lua con SendNUIMessage.
 *
 * ── Lado Lua (client.lua) ──────────────────────────────────────────
 *   SendNUIMessage({ action = 'setVisible', data = true })
 *
 * ── Lado React ─────────────────────────────────────────────────────
 *   useNuiEvent<boolean>('setVisible', (data) => setVisible(data));
 *
 * @param action   DEBE coincidir con el campo `action` enviado desde Lua.
 * @param handler  Callback que recibe el `data` del mensaje.
 */
export const useNuiEvent = <T = unknown>(
  action: string,
  handler: NuiHandlerSignature<T>,
): void => {
  // Guardamos el handler en una ref para no re-suscribir el listener en cada
  // render (el handler puede cambiar pero el listener se registra una sola vez).
  const savedHandler = useRef<NuiHandlerSignature<T>>(noop);

  useEffect(() => {
    savedHandler.current = handler;
  }, [handler]);

  useEffect(() => {
    const eventListener = (event: MessageEvent<NuiMessageData<T>>) => {
      const { action: eventAction, data } = event.data ?? {};

      if (eventAction === action) {
        savedHandler.current(data);
      }
    };

    window.addEventListener('message', eventListener);
    return () => window.removeEventListener('message', eventListener);
  }, [action]);
};
