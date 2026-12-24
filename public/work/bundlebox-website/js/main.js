import { ONECOL } from './pages.js'
import { createReel } from './reel.js'

/* A standalone copy of the portfolio's BundleBox website section: the same markup, styles
   and engine, with the page component's two effects (entrance, reel) and the shell's
   scrolled state wired in plain script. */
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const grid = document.querySelector('.rv-grid')
const shell = document.querySelector('.shell')

const onScroll = () => shell.setAttribute('data-scrolled', String(scrollY > 4))
addEventListener('scroll', onScroll, { passive: true })
onScroll()

function type(item, delay) {
  const out = item.querySelector('.rv-url-t')
  const url = item.dataset.url || ''
  if (!out || item.hasAttribute('data-typed')) return
  item.setAttribute('data-typing', '')
  out.textContent = ''
  let i = 0
  setTimeout(function step() {
    i++
    out.textContent = url.slice(0, i)
    if (i < url.length) setTimeout(step, 22 + Math.random() * 26)
    else {
      item.removeAttribute('data-typing')
      item.setAttribute('data-typed', '')
    }
  }, delay)
}

const items = [...grid.querySelectorAll('.rv-item')]
if (reduced()) {
  items.forEach((it) => {
    it.setAttribute('data-enter', 'none')
    it.setAttribute('data-typed', '')
    const out = it.querySelector('.rv-url-t')
    if (out) out.textContent = it.dataset.url || ''
  })
} else {
  const scroll = CSS.supports('animation-timeline: view()')
  const vh = innerHeight
  const cols = matchMedia(ONECOL).matches ? 1 : 2
  const later = []
  items.forEach((it, i) => {
    const col = i % cols
    const row = Math.floor(i / cols)
    if (it.getBoundingClientRect().top < vh * 0.92) type(it, col * 90 + row * 140 + 420)
    else {
      it.setAttribute('data-enter', scroll ? 'scroll' : 'wait')
      later.push(it)
    }
  })
  const io = new IntersectionObserver(
    (es) => {
      for (const e of es) {
        if (!e.isIntersecting) continue
        const it = e.target
        io.unobserve(it)
        if (it.getAttribute('data-enter') === 'wait') {
          it.style.setProperty('--rv-d', `${(items.indexOf(it) % cols) * 90}ms`)
          it.setAttribute('data-enter', 'time')
        }
        type(it, 260 + (items.indexOf(it) % cols) * 90)
      }
    },
    { threshold: 0.35 },
  )
  later.forEach((it) => io.observe(it))
}

createReel(grid, { still: reduced() })
document.documentElement.setAttribute('data-mark-still', '')
