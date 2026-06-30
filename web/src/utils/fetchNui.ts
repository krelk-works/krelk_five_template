import { getParentResourceName, isEnvBrowser } from './misc';

// ╔══════════════════════════════════════════════════════════════════╗
// ║  utils/fetchNui.ts — enviar datos de React -> Lua y leer respuesta  ║
// ╚══════════════════════════════════════════════════════════════════╝

/**
 * Llama a un `RegisterNUICallback` del lado Lua y devuelve su respuesta.
 *
 * ── Lado Lua (client.lua) ──────────────────────────────────────────
 *   RegisterNUICallback('miEvento', function(data, cb)
 *       cb({ ok = true })          -- ¡SIEMPRE llamar a cb!
 *   end)
 *
 * ── Lado React ─────────────────────────────────────────────────────
 *   const res = await fetchNui<{ ok: boolean }>('miEvento', { foo: 'bar' });
 *
 * @param eventName  DEBE coincidir con el nombre de RegisterNUICallback.
 * @param data       Cuerpo a enviar (se serializa a JSON).
 * @param mockData   Respuesta simulada al ejecutar en el navegador (dev).
 * @returns          Lo que devuelva `cb(...)` en Lua, tipado como T.
 */
export async function fetchNui<T = unknown>(
  eventName: string,
  data?: unknown,
  mockData?: T,
): Promise<T> {
  // En el navegador no existe el callback Lua: devolvemos el mock si se pasó.
  if (isEnvBrowser() && mockData !== undefined) {
    return mockData;
  }

  const options: RequestInit = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=UTF-8',
    },
    body: JSON.stringify(data ?? {}),
  };

  const resp = await fetch(
    `https://${getParentResourceName()}/${eventName}`,
    options,
  );

  return (await resp.json()) as T;
}
