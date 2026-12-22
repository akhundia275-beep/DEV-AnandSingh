import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './App'
import { pages } from './seo.js'

if (pages && ['#contact', '#about', '#cart'].includes(location.hash))
  history.replaceState(null, '', import.meta.env.BASE_URL + location.hash.slice(1) + '/' + location.search)
const root = document.getElementById('root')
const app = (
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <App />
  </BrowserRouter>
)
// Restore personalised navigation and cart state immediately on returning visits.
function personalised() {
  if (location.search || location.hash === '#saved') return true
  try {
    return (
      sessionStorage.getItem('angar-table') ||
      ![null, '{}'].includes(localStorage.getItem('angar-cart')) ||
      ![null, '[]'].includes(localStorage.getItem('angar-saved'))
    )
  } catch {
    return false
  }
}
if (
  pages &&
  root.hasChildNodes() &&
  root.dataset.route === location.pathname.replace(/\/$/, '') &&
  !personalised()
)
  hydrateRoot(root, app)
else createRoot(root).render(app)
