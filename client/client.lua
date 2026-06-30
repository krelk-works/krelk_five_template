-- ╔════════════════════════════════════════════════════════════════════╗
-- ║  CLIENTE — krelk_five_template                                       ║
-- ║  Ejemplos funcionales de la comunicación Lua  <->  React (NUI).      ║
-- ╚════════════════════════════════════════════════════════════════════╝
--
-- Resumen del flujo:
--   Lua  -> React : SendNUIMessage({ action = '...', data = ... })
--                   (se escucha en React con useNuiEvent('action', cb))
--   React -> Lua  : fetchNui('callbackName', payload)
--                   (se escucha en Lua con RegisterNUICallback('callbackName', cb))
--
-- BUENA PRÁCTICA: usa SIEMPRE el mismo nombre en `action`/callback en ambos lados.

local isOpen = false

--- Abre la UI: da foco al NUI y avisa a React.
local function openUI()
    if isOpen then return end
    isOpen = true

    -- SetNUIFocus(teclado, ratón). true,true => cursor visible + captura de teclado.
    SetNUIFocus(true, true)

    -- El campo `action` DEBE coincidir con el useNuiEvent del lado React.
    SendNUIMessage({
        action = 'setVisible',
        data = true,
    })
end

--- Cierra la UI: libera el foco y oculta el React.
local function closeUI()
    if not isOpen then return end
    isOpen = false

    -- IMPRESCINDIBLE: liberar el foco al cerrar o el jugador se queda bloqueado
    -- (no puede moverse ni disparar).
    SetNUIFocus(false, false)

    SendNUIMessage({
        action = 'setVisible',
        data = false,
    })
end

-- Comando para abrir la interfaz (/krelk por defecto, ver config.lua).
RegisterCommand(Config.OpenCommand, function()
    openUI()
end, false)

-- Keybind opcional: aparece en Ajustes > Controles para que el jugador lo cambie.
RegisterKeyMapping(Config.OpenCommand, 'Abrir UI de krelk', 'keyboard', Config.OpenKey)

-- ╔════════════════════════════════════════════════════════════════════╗
-- ║  NUI CALLBACKS   (React -> Lua, vía fetchNui)                        ║
-- ╠════════════════════════════════════════════════════════════════════╣
-- ║  Regla de oro: SIEMPRE llamar a `cb(...)`, aunque sea cb({}).        ║
-- ║  Si no lo haces, la promesa de fetchNui en React queda colgada.      ║
-- ╚════════════════════════════════════════════════════════════════════╝

--- React llama fetchNui('hideFrame') al pulsar ESC o el botón de cerrar.
RegisterNUICallback('hideFrame', function(_, cb)
    closeUI()
    cb({ ok = true })
end)

--- Ejemplo: React pide datos del jugador -> fetchNui('getClientData', { label }).
RegisterNUICallback('getClientData', function(data, cb)
    local ped = PlayerPedId()
    local coords = GetEntityCoords(ped)

    -- BUENA PRÁCTICA: valida lo que llega de la UI antes de usarlo.
    local label = (type(data) == 'table' and type(data.label) == 'string')
        and data.label
        or 'sin etiqueta'

    cb({
        ok = true,
        label = label,
        coords = { x = coords.x, y = coords.y, z = coords.z },
        heading = GetEntityHeading(ped),
        health = GetEntityHealth(ped),
    })
end)

--- Ejemplo: acción sin respuesta relevante (solo confirma recepción).
RegisterNUICallback('doAction', function(data, cb)
    if Config.Debug then
        print(('[krelk] Acción recibida desde la UI: %s'):format(json.encode(data)))
    end

    -- Aquí dispararías lógica de juego o un evento al servidor:
    -- TriggerServerEvent('krelk:server:doSomething', data)
    cb({ ok = true })
end)

-- ╔════════════════════════════════════════════════════════════════════╗
-- ║  Lua -> React   (eventos del juego que actualizan la UI)             ║
-- ╚════════════════════════════════════════════════════════════════════╝

--- Ejemplo de cómo empujar datos a la UI desde un evento de red.
--- En React se escucha con: useNuiEvent('notify', (msg) => { ... })
RegisterNetEvent('krelk:client:notify', function(message)
    SendNUIMessage({
        action = 'notify',
        data = message,
    })
end)

-- BUENA PRÁCTICA (rendimiento): si necesitas enviar datos en bucle (velocímetro,
-- HUD...), NO uses Wait(0). Envía solo cuando el valor cambie y limita la
-- frecuencia (Wait(100+)). Cada SendNUIMessage tiene coste.
