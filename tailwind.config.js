// tailwind.config.js

/** @type {import('tailwindcss').Config} */
export default {
  // ESTA ES LA SECCIÓN CORREGIDA
  content: [
    "./index.html", // Busca en el index.html de la raíz
    "./src/**/*.{js,ts,jsx,tsx}", // Busca en TODOS los archivos de la carpeta src
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}