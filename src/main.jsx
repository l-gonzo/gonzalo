import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque'
import './estilos/index.css'
import App from './App.jsx'
import Carga from './componentes/Carga.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    <Carga />
  </StrictMode>,
)
