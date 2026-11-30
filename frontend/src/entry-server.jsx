import { renderToString } from 'react-dom/server'
import App, { PATHS } from './App.jsx'
import { PAGES } from './data.js'

/** Used by scripts/prerender.mjs to bake each page's real HTML into dist/ at build time. */
export const render = url => renderToString(<App url={url} />)
export { PATHS, PAGES }
