// src/renderer/src/main.tsx

import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './assets/index.css' // <-- AÑADE ESTA LÍNEA

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)