import { useState } from 'react';
import { useVisibility } from './providers/VisibilityProvider';
import { useNuiEvent } from './hooks/useNuiEvent';
import { fetchNui } from './utils/fetchNui';
import { debugData } from './utils/debugData';

// ╔══════════════════════════════════════════════════════════════════╗
// ║  App.tsx — ejemplos vivos de fetchNui, useNuiEvent y RegisterNUICb  ║
// ╚══════════════════════════════════════════════════════════════════╝

// DESARROLLO: al abrir en el navegador (npm run dev) simulamos que Lua mandó
// { action: 'setVisible', data: true } para ver la UI sin entrar a FiveM.
// Dentro del juego esta línea no hace nada.
debugData([{ action: 'setVisible', data: true }]);

// Tipo de la respuesta del callback Lua 'getClientData'.
interface ClientData {
  ok: boolean;
  label: string;
  coords: { x: number; y: number; z: number };
  heading: number;
  health: number;
}

export default function App() {
  const { visible, setVisible } = useVisibility();
  const [clientData, setClientData] = useState<ClientData | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // ── EJEMPLO 1: useNuiEvent (Lua -> React) ──────────────────────────
  // Lua: SendNUIMessage({ action = 'notify', data = 'mensaje' })
  useNuiEvent<string>('notify', (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  });

  // ── EJEMPLO 2: fetchNui con respuesta (React -> Lua -> React) ───────
  // Lua: RegisterNUICallback('getClientData', function(data, cb) ... end)
  const handleGetData = async () => {
    setLoading(true);
    const res = await fetchNui<ClientData>(
      'getClientData',
      { label: 'Hola desde React' },
      // mockData: solo se usa en el navegador (dev), nunca en FiveM.
      {
        ok: true,
        label: 'mock (navegador)',
        coords: { x: 215.7, y: -810.2, z: 30.7 },
        heading: 142.5,
        health: 200,
      },
    );
    setClientData(res);
    setLoading(false);
  };

  // ── EJEMPLO 3: fetchNui de "acción" (no nos importa la respuesta) ───
  // Lua: RegisterNUICallback('doAction', function(data, cb) ... cb({ok=true}) end)
  const handleAction = () => {
    fetchNui('doAction', { type: 'saludo', value: 42 });
  };

  // ── EJEMPLO 4: cerrar la UI (React -> Lua libera el foco) ───────────
  // Lua: RegisterNUICallback('hideFrame', ...) -> SetNUIFocus(false, false)
  const handleClose = () => {
    fetchNui('hideFrame').catch(() => setVisible(false));
  };

  // BUENA PRÁCTICA: no montamos nada si la UI está oculta.
  if (!visible) return null;

  return (
    <div className="flex h-full w-full items-center justify-center font-sans">
      <div className="w-[440px] rounded-2xl bg-neutral-900/90 p-6 text-neutral-100 shadow-2xl ring-1 ring-white/10 backdrop-blur">
        <header className="mb-4 flex items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight">
            krelk <span className="text-emerald-400">NUI</span> template
          </h1>
          <button
            onClick={handleClose}
            className="rounded-lg px-2 py-1 text-sm text-neutral-400 transition hover:bg-white/10 hover:text-white"
          >
            ✕ (ESC)
          </button>
        </header>

        <p className="mb-5 text-sm text-neutral-400">
          Ejemplos de <code className="text-emerald-300">fetchNui</code>,{' '}
          <code className="text-emerald-300">useNuiEvent</code> y{' '}
          <code className="text-emerald-300">RegisterNUICallback</code>.
        </p>

        <div className="flex flex-col gap-3">
          <button
            onClick={handleGetData}
            disabled={loading}
            className="rounded-xl bg-emerald-500 px-4 py-2 font-semibold text-neutral-950 transition hover:bg-emerald-400 disabled:opacity-50"
          >
            {loading ? 'Cargando…' : 'fetchNui → getClientData'}
          </button>

          <button
            onClick={handleAction}
            className="rounded-xl bg-white/10 px-4 py-2 font-semibold transition hover:bg-white/20"
          >
            fetchNui → doAction (sin respuesta)
          </button>
        </div>

        {/* Resultado del callback Lua */}
        {clientData && (
          <pre className="mt-5 max-h-48 overflow-auto rounded-xl bg-black/40 p-3 text-xs text-emerald-200">
            {JSON.stringify(clientData, null, 2)}
          </pre>
        )}

        <p className="mt-5 text-xs text-neutral-500">
          Tip: en el juego, dispara{' '}
          <code>TriggerClientEvent('krelk:client:notify', id, 'texto')</code>{' '}
          para ver el toast (useNuiEvent).
        </p>
      </div>

      {/* Toast alimentado por useNuiEvent('notify') */}
      {toast && (
        <div className="absolute bottom-8 rounded-xl bg-emerald-500 px-4 py-2 font-medium text-neutral-950 shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
