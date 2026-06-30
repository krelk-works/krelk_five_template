# krelk_fivem_template

Plantilla base para scripts de **FiveM con NUI en React + TypeScript + Vite + Tailwind**.
Lista para clonar y empezar: incluye `fetchNui`, `useNuiEvent`, `misc`, un
`VisibilityProvider` y ejemplos funcionando para recordar la estructura de la
comunicación Lua ↔ React.

> ⚠️ **Versiones fijadas a propósito.** El navegador interno (CEF/Chromium) que
> monta FiveM es antiguo y **no soporta Tailwind 4**. Por eso se usa
> **Tailwind 3.4.x**. No actualices a Tailwind 4 hasta que CEF se modernice.

---

## 📁 Estructura

```
krelk_fivem_template/
├── fxmanifest.lua          # ui_page -> web/build/index.html
├── config.lua              # comando, keybind, debug
├── client/client.lua       # SendNUIMessage + RegisterNUICallback (ejemplos)
├── server/server.lua       # evento de servidor de ejemplo
└── web/                    # app React de la NUI
    ├── vite.config.ts      # base: './'  + outDir 'build' (ajustes para FiveM)
    ├── tailwind.config.js  # Tailwind 3.4.x
    └── src/
        ├── main.tsx
        ├── App.tsx                     # EJEMPLOS de los 3 patrones
        ├── index.css                   # fondo transparente (clave en FiveM)
        ├── hooks/useNuiEvent.ts        # Lua  -> React
        ├── providers/VisibilityProvider.tsx
        └── utils/
            ├── fetchNui.ts             # React -> Lua
            ├── misc.ts                 # isEnvBrowser, getParentResourceName…
            └── debugData.ts            # simular Lua en el navegador (dev)
```

---

## 🚀 Uso

```bash
cd web
npm install
npm run dev      # desarrollo en el navegador (http://localhost:3000)
npm run build    # genera web/build/ -> esto es lo que carga FiveM
```

Después de `npm run build`, copia/symlinkea la carpeta del recurso a tu server,
añádelo con `ensure krelk_fivem_template` y en el juego escribe `/krelk`
(o pulsa la tecla del keybind) para abrir la UI.

> El `.gitignore` excluye `web/build/`. Recuerda ejecutar `npm run build`
> antes de desplegar en el servidor.

---

## 🔄 Cómo se comunican Lua y React

### 1. Lua → React  (`SendNUIMessage` + `useNuiEvent`)

```lua
-- client.lua
SendNUIMessage({ action = 'notify', data = 'Hola mundo' })
```

```tsx
// React
useNuiEvent<string>('notify', (msg) => console.log(msg));
```

El `action` de Lua **debe coincidir** con el primer argumento de `useNuiEvent`.

### 2. React → Lua  (`fetchNui` + `RegisterNUICallback`)

```tsx
// React
const res = await fetchNui<{ ok: boolean }>('doAction', { value: 42 });
```

```lua
-- client.lua
RegisterNUICallback('doAction', function(data, cb)
    print(data.value)   -- 42
    cb({ ok = true })   -- ¡SIEMPRE llamar a cb!
end)
```

El nombre de `fetchNui` **debe coincidir** con el de `RegisterNUICallback`.

### 3. Abrir / cerrar (foco del NUI)

```lua
-- abrir
SetNUIFocus(true, true)                              -- teclado + ratón
SendNUIMessage({ action = 'setVisible', data = true })

-- cerrar (callback que React llama con fetchNui('hideFrame'))
RegisterNUICallback('hideFrame', function(_, cb)
    SetNUIFocus(false, false)                        -- ¡liberar foco!
    SendNUIMessage({ action = 'setVisible', data = false })
    cb({ ok = true })
end)
```

---

## ✅ Buenas prácticas (React + FiveM)

**FiveM / Lua**
- `base: './'` en Vite: con rutas absolutas la UI sale en blanco dentro de FiveM.
- Fondo `transparent` en `body`/`#root`: si no, la UI tapa el juego con blanco.
- **Siempre** `SetNUIFocus(false, false)` al cerrar, o el jugador queda bloqueado.
- **Siempre** llama a `cb(...)` en cada `RegisterNUICallback`, o `fetchNui` se cuelga.
- No envíes `SendNUIMessage` en bucle con `Wait(0)`. Manda solo cuando el valor
  cambie y limita la frecuencia (`Wait(100+)`).
- **Seguridad:** nunca confíes en datos del cliente. Valida tipo/rango/permisos
  en el **servidor** (no en el callback NUI, que el jugador controla).

**React**
- Tipa las respuestas de `fetchNui<T>()` y los eventos `useNuiEvent<T>()`.
- Usa `mockData` en `fetchNui` y `debugData()` para desarrollar en el navegador
  sin arrancar el juego.
- `useNuiEvent` guarda el handler en una `ref`: puedes pasar funciones inline sin
  re-suscribir el listener.
- Renderiza condicionalmente con `visible` para no montar la UI cuando está oculta.

---

## 🐛 Depuración

- DevTools del CEF en vivo: abre `http://localhost:13172/` con un navegador
  Chromium mientras el juego corre (requiere modo desarrollador).
- Logs de cliente: consola **F8** en el juego.
- `Config.Debug = true` activa prints en cliente y servidor.
