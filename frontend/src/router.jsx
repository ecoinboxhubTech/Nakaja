import { createContext, useContext, useEffect, useState } from 'react'

/** Tiny History-API router: one URL per page, no extra dependency. */
const Ctx = createContext('/')
export const usePath = () => useContext(Ctx)

export const normalize = p => (p.length > 1 ? p.replace(/\/+$/, '') : p) || '/'

export function navigate(to) {
  const u = new URL(to, location.href)
  history.pushState(null, '', u.pathname + u.search + u.hash)
  dispatchEvent(new Event('navigate'))
}

function scrollToHash(hash) {
  const el = hash && document.getElementById(decodeURIComponent(hash.slice(1)))
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  else window.scrollTo(0, 0)
}

export function Router({ url, children }) {
  const [path, setPath] = useState(() => normalize(url ?? (typeof location !== 'undefined' ? location.pathname : '/')))

  useEffect(() => {
    const sync = () => {
      setPath(normalize(location.pathname))
      // wait one frame so the new page is rendered before scrolling
      requestAnimationFrame(() => scrollToHash(location.hash))
    }
    // intercept same-origin <a href="/..."> clicks so pages switch without a full reload
    const click = e => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = e.target.closest?.('a[href]')
      if (!a || a.target || a.hasAttribute('download')) return
      const href = a.getAttribute('href')
      if (!href.startsWith('/') || href.startsWith('//') || href.startsWith('/api/')) return
      e.preventDefault()
      const u = new URL(href, location.href)
      if (u.pathname === location.pathname && u.hash === location.hash && !u.hash) return window.scrollTo({ top: 0, behavior: 'smooth' })
      navigate(href)
    }
    addEventListener('popstate', sync)
    addEventListener('navigate', sync)
    document.addEventListener('click', click)
    return () => { removeEventListener('popstate', sync); removeEventListener('navigate', sync); document.removeEventListener('click', click) }
  }, [])

  return <Ctx.Provider value={path}>{children}</Ctx.Provider>
}
