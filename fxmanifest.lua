fx_version 'cerulean'
game 'gta5'
lua54 'yes'

author 'krelk'
description 'Plantilla base FiveM + React NUI (Tailwind 3.4)'
version '1.0.0'

-- ╔════════════════════════════════════════════════════════════════════╗
-- ║  SCRIPTS                                                             ║
-- ╚════════════════════════════════════════════════════════════════════╝
shared_scripts {
    'config.lua',
}

client_scripts {
    'client/client.lua',
}

server_scripts {
    'server/server.lua',
}

-- ╔════════════════════════════════════════════════════════════════════╗
-- ║  NUI                                                                 ║
-- ╠════════════════════════════════════════════════════════════════════╣
-- ║  IMPORTANTE: ui_page apunta al index.html GENERADO por Vite          ║
-- ║  (`npm run build` dentro de /web). No apuntes a /web/index.html.     ║
-- ╚════════════════════════════════════════════════════════════════════╝
ui_page 'web/build/index.html'

files {
    'web/build/index.html',
    'web/build/**/*',
}
