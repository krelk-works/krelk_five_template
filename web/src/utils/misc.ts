// ╔══════════════════════════════════════════════════════════════════╗
// ║  utils/misc.ts — utilidades varias compartidas por la UI            ║
// ╚══════════════════════════════════════════════════════════════════╝

/**
 * ¿Estamos en un navegador normal (dev) en lugar del CEF de FiveM?
 *
 * FiveM inyecta `window.invokeNative`; un navegador corriente no lo tiene.
 * Sirve para activar mocks y datos de prueba solo durante el desarrollo.
 */
export const isEnvBrowser = (): boolean => !(window as any).invokeNative;

/**
 * Devuelve el nombre del recurso padre, necesario para construir las URLs
 * de fetchNui -> https://cfx-nui-<resource>/<callback>.
 *
 * En FiveM el hostname es "cfx-nui-<resource>"; en el navegador devolvemos
 * un nombre fijo para que los mocks no fallen.
 */
export const getParentResourceName = (): string => {
  if (isEnvBrowser()) return 'krelk_five_template';
  return window.location.hostname.replace('cfx-nui-', '');
};

/** Función vacía reutilizable (handlers por defecto, etc.). */
export const noop = (): void => {};

/** Promesa que espera `ms` milisegundos. Útil en mocks de desarrollo. */
export const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));
