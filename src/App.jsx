import { useState, useEffect, useCallback, useRef, Fragment } from 'react'
import photos from './photos.js'
import { EMAIL, STOPS, STATS, LEARN } from './data.js'

const ALL = STOPS.flatMap(s => s.photos.map(([n, cap]) => ({ n, cap })))

/* ---------- helpers ---------- */

function useCountUp(target, duration = 1400, start = false) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (!start) return
    const num = parseFloat(String(target).replace(/[^\d.]/g, '')) || 0
    const suffix = String(target).replace(/[\d.]/g, '')
    let raf, t0
    const tick = (t) => {
      if (!t0) t0 = t
      const p = Math.min((t - t0) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setVal(Math.round(num * eased) + suffix)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration, start])
  return val
}

function useInView(options = {}) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setInView(true); io.disconnect() }
    }, { threshold: 0.2, ...options })
    io.observe(el)
    return () => io.disconnect()
  }, [options])
  return [ref, inView]
}

/* ---------- theme toggle ---------- */

function useTheme() {
  const [theme, setTheme] = useState(() =>
    (typeof localStorage !== 'undefined' && localStorage.getItem('theme')) || 'dark'
  )
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])
  return [theme, () => setTheme(t => (t === 'dark' ? 'light' : 'dark'))]
}

/* ---------- HOME PAGE ---------- */

function HomePage({ onEnter }) {
  const [theme, toggleTheme] = useTheme()
  return (
    <div className="home">
      <button className="theme-btn" onClick={toggleTheme} aria-label="Toggle theme">
        {theme === 'dark' ? '☀︎' : '☾'}
      </button>

      <div className="home-bg" aria-hidden="true">
        <span className="orb o1" /><span className="orb o2" /><span className="orb o3" />
      </div>

      <div className="home-inner">
        <p className="eyebrow">Educational Tour · Portfolio</p>

        <h1 className="home-name">
          Mark Edson <span>Velasco</span>
        </h1>

        <div className="home-chips">
          <span className="chip">BSIT — 3A</span>
          <span className="chip">ADV103</span>
          <span className="chip">CET Educ-Tour</span>
        </div>

        <p className="home-lede">
          A photo record of our CET Educ-Tour around Davao City — the emergency
          services, the people, and the lessons we brought home.
        </p>

        <button className="btn enter" onClick={onEnter}>
          Enter Portfolio <span aria-hidden="true">→</span>
        </button>

        <p className="home-foot">Click any photo inside to view it full-screen</p>
      </div>
    </div>
  )
}

/* ---------- nav ---------- */

function Nav({ onHome }) {
  const links = [['overview', 'Overview'], ['stops', 'Stops'], ['learned', 'Takeaways'], ['contact', 'Contact']]
  const [progress, setProgress] = useState(0)
  const [active, setActive] = useState('overview')
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement
      const max = h.scrollHeight - h.clientHeight
      setProgress(max > 0 ? (h.scrollTop / max) * 100 : 0)
      setScrolled(h.scrollTop > 40)
      let current = links[0][0]
      for (const [id] of links) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= 120) current = id
      }
      setActive(current)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <Fragment>
      <div className="progress" style={{ width: progress + '%' }} />
      <nav className={scrolled ? 'scrolled' : ''}>
        <div className="wrap">
          <b onClick={onHome} className="brand" title="Back to home">Mark Edson Velasco</b>
          <ul>
            {links.map(([id, l]) => (
              <li key={id}>
                <a href={'#' + id} className={active === id ? 'active' : ''}>{l}</a>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </Fragment>
  )
}

/* ---------- hero (portfolio) ---------- */

function Hero() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  return (
    <header className="hero"><div className="wrap">
      <div>
        <h1>Educational Tour Portfolio</h1>
        <p className="lede">Mark Edson Velasco · BSIT 3A · ADV103. A day visiting Davao City's
          911 emergency services — click any photo to open it full-screen.</p>
        <div className="hero-actions">
          <a className="btn" href="#stops">Browse the stops</a>
          <a className="btn ghost" href="#learned">Read takeaways</a>
        </div>
      </div>
      {photos[0] && (
        <div
          className="hero-img"
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            setTilt({
              x: ((e.clientX - r.left) / r.width - 0.5) * 12,
              y: ((e.clientY - r.top) / r.height - 0.5) * 12,
            })
          }}
          onMouseLeave={() => setTilt({ x: 0, y: 0 })}
          style={{ transform: `perspective(800px) rotateY(${tilt.x}deg) rotateX(${-tilt.y}deg)` }}
        >
          <img src={photos[0]} alt="Tour cover" />
        </div>
      )}
    </div></header>
  )
}

/* ---------- overview ---------- */



/* ---------- overview ---------- */

function Overview() {
  const [ref, inView] = useInView()
  return (
    <section id="overview"><div className="wrap" ref={ref}>
      <h2>Overview</h2>

      <p className="intro">
        On our <strong>CET Educ-Tour</strong> for <strong>ADV103</strong>, our section
        (<strong>BSIT 3A</strong>) spent a day around Davao City to see how the people and
        systems behind the city actually work — from emergency responders to the offices that
        keep services running. This page is my record of that day: where we went, what we saw,
        and what I took away from it.
      </p>

      <div className="context">
        <div className="context-card">
          <h3>Why we went</h3>
          <p>
            The tour was part of our coursework — a chance to connect classroom concepts in
            information technology and public service to real operations on the ground. Seeing
            how emergency dispatch, coordination, and records are handled firsthand made the
            theory feel concrete.
          </p>
        </div>
        <div className="context-card">
          <h3>What we did</h3>
          <p>
            We visited several stops across the city, listened to staff walk us through their
            processes, asked questions, and documented each site with photos. Each stop below
            includes the moments I found most worth remembering.
          </p>
        </div>
      </div>
    </div></section>
  )
}
function StatCard({ label, value, start, delay }) {
  const [go, setGo] = useState(false)
  useEffect(() => {
    if (!start) return
    const t = setTimeout(() => setGo(true), delay)
    return () => clearTimeout(t)
  }, [start, delay])
  const shown = useCountUp(value, 1400, go)
  return (
    <div className={'stat' + (go ? ' in' : '')}>
      <span className="stat-value">{go ? shown : 0}</span>
      <span className="stat-label">{label}</span>
    </div>
  )
}

/* ---------- stops ---------- */

function Stops({ onOpen }) {
  const [filter, setFilter] = useState('all')
  const [sortNewest, setSortNewest] = useState(false)
  const shown = STOPS.filter(s => filter === 'all' || s.title === filter)

  return (
    <section id="stops"><div className="wrap">
      <div className="stops-head">
        <h2>Stops</h2>
        <div className="controls">
          <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter stops">
            <option value="all">All stops</option>
            {STOPS.map((s, i) => <option key={i} value={s.title}>{s.title}</option>)}
          </select>
          <button className="btn ghost sm" onClick={() => setSortNewest(v => !v)}>
            {sortNewest ? 'Original order' : 'Reverse order'}
          </button>
        </div>
      </div>
      {(sortNewest ? [...shown].reverse() : shown).map((stop, si) => (
        <StopBlock key={stop.title + si} stop={stop} onOpen={onOpen} />
      ))}
    </div></section>
  )
}

function StopBlock({ stop, onOpen }) {
  const [ref, inView] = useInView({ threshold: 0.1 })
  return (
    <article className={'stop reveal' + (inView ? ' in' : '')} ref={ref}>
      <h3>{stop.title}</h3>
      {stop.blurb && <p className="blurb">{stop.blurb}</p>}
      <div className="grid">
        {stop.photos.map(([n, cap], pi) => {
          const idx = ALL.findIndex(p => p.n === n)
          return (
            <figure key={pi} onClick={() => onOpen(idx)} style={{ transitionDelay: (pi * 60) + 'ms' }}>
              <div className="thumb">
                <img src={photos[n]} alt={cap} loading="lazy" />
                <span className="zoom">⤢</span>
              </div>
              <figcaption>{cap}</figcaption>
            </figure>
          )
        })}
      </div>
    </article>
  )
}

/* ---------- takeaways ---------- */

function Learned() {
  const [ref, inView] = useInView()
  return (
    <section id="learned"><div className="wrap" ref={ref}>
      <h2>Takeaways</h2>
      <ul className="learn">
        {LEARN.map((item, i) => (
          <LearnedItem key={i} text={item} start={inView} delay={i * 100} />
        ))}
      </ul>
    </div></section>
  )
}

function LearnedItem({ text, start, delay }) {
  const [go, setGo] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!start) return
    const t = setTimeout(() => setGo(true), delay)
    return () => clearTimeout(t)
  }, [start, delay])
  return (
    <li className={'learn-item' + (go ? ' in' : '') + (open ? ' open' : '')} onClick={() => setOpen(v => !v)}>
      <span className="dot" />
      <span>{text}</span>
    </li>
  )
}

function Contact() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(EMAIL); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch {}
  }
  return (
    <section id="contact"><div className="wrap">
      <h2>Contact</h2>
      <p>Questions or corrections? <a href={'mailto:' + EMAIL}>{EMAIL}</a></p>
      <button className="btn ghost sm" onClick={copy}>{copied ? 'Copied!' : 'Copy email'}</button>
    </div></section>
  )
}

/* ---------- lightbox ---------- */

function Lightbox({ index, onClose, onPrev, onNext, onGo }) {
  const photo = ALL[index]
  const [zoomed, setZoomed] = useState(false)
  const touch = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowLeft') onPrev()
      else if (e.key === 'ArrowRight') onNext()
      else if (e.key === 'z' || e.key === 'Z') setZoomed(z => !z)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, onPrev, onNext])

  useEffect(() => setZoomed(false), [index])

  if (!photo) return null
  return (
    <div
      className="lightbox"
      onClick={onClose}
      onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY } }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - touch.current.x
        const dy = e.changedTouches[0].clientY - touch.current.y
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) (dx < 0 ? onNext : onPrev)()
      }}
    >
      <button className="lb-close" onClick={onClose} aria-label="Close">&times;</button>
      <button className="lb-prev" onClick={(e) => { e.stopPropagation(); onPrev() }} aria-label="Previous">&#8249;</button>
      <figure className={zoomed ? 'zoomed' : ''} onClick={(e) => { e.stopPropagation(); setZoomed(z => !z) }}>
        <img src={photos[photo.n]} alt={photo.cap} />
        <figcaption>{photo.cap} <small>({index + 1} / {ALL.length})</small></figcaption>
      </figure>
      <button className="lb-next" onClick={(e) => { e.stopPropagation(); onNext() }} aria-label="Next">&#8250;</button>
      <div className="lb-strip" onClick={(e) => e.stopPropagation()}>
        {ALL.map((p, i) => (
          <button
            key={i}
            className={'lb-thumb' + (i === index ? ' on' : '')}
            onClick={() => onGo(i)}
            aria-label={`View ${p.cap}`}
          >
            <img src={photos[p.n]} alt="" />
          </button>
        ))}
      </div>
    </div>
  )
}

/* ---------- app shell ---------- */

export default function App() {
  const [page, setPage] = useState('home')     // 'home' | 'portfolio'
  const [open, setOpen] = useState(null)

  const close = useCallback(() => setOpen(null), [])
  const prev = useCallback(() => setOpen(i => (i - 1 + ALL.length) % ALL.length), [])
  const next = useCallback(() => setOpen(i => (i + 1) % ALL.length), [])

  useEffect(() => {
    document.body.style.overflow = open !== null ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  const enter = () => {
    setPage('portfolio')
    window.scrollTo(0, 0)
  }
  const goHome = () => {
    setPage('home')
    window.scrollTo(0, 0)
  }

  if (page === 'home') return <HomePage onEnter={enter} />

  return (
    <Fragment>
      <Nav onHome={goHome} />
      <Hero />
      <Overview />
      <Stops onOpen={setOpen} />
      <Learned />
      <Contact />
      {open !== null && (
        <Lightbox index={open} onClose={close} onPrev={prev} onNext={next} onGo={setOpen} />
      )}
    </Fragment>
  )
}