import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

const AdminApp = lazy(() => import('./admin/AdminApp'))
const isAdmin = typeof window !== 'undefined' && /^\/admin(\/|$)/.test(window.location.pathname)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isAdmin ? (
      <Suspense
        fallback={
          <div style={{ padding: 48, textAlign: 'center', fontFamily: 'sans-serif' }}>
            Loading Nutrifield Command Center...
          </div>
        }
      >
        <AdminApp />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
)
