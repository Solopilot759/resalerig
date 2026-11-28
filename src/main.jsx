import './utils/migrate'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import '@fontsource-variable/manrope'
import App from './App'
import { ToastProvider } from './components/ui/Toast'
import './styles/base.css'
import './styles/layout.css'
import './styles/components.css'
import './styles/pages.css'
import './styles/print.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Updates apply immediately, so search boxes backed by the address never lag or drop input. */}
    <BrowserRouter useTransitions={false}>
      <ToastProvider>
        <App />
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>,
)
