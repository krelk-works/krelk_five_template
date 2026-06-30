/** @type {import('tailwindcss').Config} */
// NOTA: se usa Tailwind 3.4.x a propósito. El Chromium (CEF) que monta FiveM
// es antiguo y NO soporta Tailwind 4 (usa @layer/oklch/nesting modernos que
// rompen). Mantener la línea 3.4.x hasta que CEF actualice.
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
};
