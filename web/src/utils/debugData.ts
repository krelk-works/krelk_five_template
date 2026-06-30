import { isEnvBrowser } from './misc';

// ╔══════════════════════════════════════════════════════════════════╗
// ║  utils/debugData.ts — simular SendNUIMessage al desarrollar en web  ║
// ╚══════════════════════════════════════════════════════════════════╝

interface DebugEvent<T = unknown> {
  action: string;
  data: T;
}

/**
 * Dispara eventos "message" falsos para probar la UI en el navegador SIN FiveM.
 * Dentro del juego (CEF) NO hace nada, así que es seguro dejarlo en el código.
 *
 * Uso típico (al inicio de App.tsx):
 *   debugData([{ action: 'setVisible', data: true }]);
 *
 * @param events  Lista de eventos a emular (mismo formato que SendNUIMessage).
 * @param timer   Retardo en ms antes de dispararlos.
 */
export const debugData = <T = unknown>(
  events: DebugEvent<T>[],
  timer = 1000,
): void => {
  if (!isEnvBrowser()) return;

  for (const event of events) {
    setTimeout(() => {
      window.dispatchEvent(
        new MessageEvent('message', {
          data: {
            action: event.action,
            data: event.data,
          },
        }),
      );
    }, timer);
  }
};
