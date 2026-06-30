-- ╔════════════════════════════════════════════════════════════════════╗
-- ║  SERVIDOR — krelk_five_template                                      ║
-- ╚════════════════════════════════════════════════════════════════════╝

-- Mensaje de arranque para confirmar que el recurso cargó.
AddEventHandler('onResourceStart', function(resourceName)
    if GetCurrentResourceName() ~= resourceName then return end
    print(('^2[krelk]^7 %s v%s iniciado.'):format(
        resourceName,
        GetResourceMetadata(resourceName, 'version', 0) or '?'
    ))
end)

-- ╔════════════════════════════════════════════════════════════════════╗
-- ║  Ejemplo de evento servidor                                          ║
-- ╠════════════════════════════════════════════════════════════════════╣
-- ║  SEGURIDAD: NUNCA confíes en los datos que envía el cliente.         ║
-- ║  Valida tipo, rango y permisos SIEMPRE en el servidor.               ║
-- ╚════════════════════════════════════════════════════════════════════╝
RegisterNetEvent('krelk:server:doSomething', function(payload)
    local src = source -- ID del jugador que disparó el evento (fiable).

    -- Validación defensiva de ejemplo.
    if type(payload) ~= 'table' then return end

    if Config.Debug then
        print(('[krelk] %s envió: %s'):format(GetPlayerName(src), json.encode(payload)))
    end

    -- Devuelve algo al cliente -> él lo reenvía a la UI con SendNUIMessage.
    TriggerClientEvent('krelk:client:notify', src, 'Servidor procesó tu acción ✔')
end)
