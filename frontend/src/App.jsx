import { useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { Header, Footer, Support, Icon } from './components/Shell.jsx'
import Chat from './components/Chat.jsx'
import { Hero, Marquee, Programs, Gallery, Stats, About, Journey, Values, Founder, Book, Involved, Faq, Cta, Contact } from './sections.jsx'
import { PAGES } from './data.js'
import { Router, usePath } from './router.jsx'

/** Which sections make up each page. */
const ROUTES = {
  '/': ({ onSupport }) => <><Hero onSupport={onSupport} /><Marquee /><Stats /><Involved /><Cta /></>,
  '/about': () => <><About /><Journey /><Cta /></>,
  '/programs': () => <><Programs /><Cta /></>,
  '/gallery': () => <><Gallery /><Cta /></>,
  '/values': () => <><Values /><Cta /></>,
  '/founder': () => <><Founder /><Book /><Cta /></>,
  '/contact': () => <><Contact /><Faq /></>,
}
export const PATHS = Object.keys(ROUTES)

const NotFound = () => (
  <section className="wrap grid min-h-[60vh] place-items-center py-32 text-center">
    <div>
      <h1 className="h2">Page not found</h1>
      <p className="mt-3 text-ink-500">The page you are looking for does not exist.</p>
      <a href="/" className="btn btn-pink mt-6">Back to home <Icon n="arrow_forward" c="!text-[20px]" /></a>
    </div>
  </section>)

function Site() {
  const path = usePath()
  const [support, setSupport] = useState(false)
  const [chat, setChat] = useState(false)
  const Page = ROUTES[path] || NotFound

  useEffect(() => {
    const [title, desc] = PAGES[path] || ['Page not found | Nakajah Care Foundation']
    document.title = title
    if (desc) document.querySelector('meta[name="description"]')?.setAttribute('content', desc)
  }, [path])

  return (
    <MotionConfig reducedMotion="user">
      <Header active={path} onSupport={() => setSupport(true)} />
      {/* inner pages start below the fixed header; the home hero handles its own spacing */}
      <main className={path === '/' ? '' : 'pt-14 md:pt-8'}>
        <Page key={path} onSupport={() => setSupport(true)} />
      </main>
      <Footer />
      <Chat open={chat} setOpen={setChat} onUrgent={() => { setSupport(true) }} />
      <Support open={support} setOpen={setSupport} />
    </MotionConfig>)
}

export default function App({ url }) {
  return <Router url={url}><Site /></Router>
}
