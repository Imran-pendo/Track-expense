import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { buildId } from './pendo-build.js'

// Boot Novus once with an anonymous visitor. The signed-in user is identified in useAuth.
pendo.initialize({
  buildId,
  visitor: {
    id: '',
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
