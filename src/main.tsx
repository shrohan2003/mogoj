import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './App'
import { isPage, PAGES } from './pages'
import './styles/index.css'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}><App /></BrowserRouter>
  </StrictMode>
)

// The page we are on must be complete before React takes over the prerendered HTML.
const path = window.location.pathname.slice(import.meta.env.BASE_URL.length).replace(/\/$/, '')
if (isPage(path)) await PAGES[path].ready()

// The built site ships prerendered HTML; the dev server starts with an empty page.
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)

// The other pages are small. Once this one is quiet they come too, so a tap answers at once, even when the connection breaks.
setTimeout(() => Object.values(PAGES).forEach(({ ready }) => ready().catch(() => {})), 3000)
