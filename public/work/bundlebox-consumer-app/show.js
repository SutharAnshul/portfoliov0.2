/* BundleBox App: the showcase grid, of phone screens.
   Three columns (two on a phone) of iPhone-shaped windows, sized so two rows stand in the viewport.
   A window opens into a screen two columns wide and two rows tall, its words in the column beside
   it; the other windows slide into the space it leaves (grid auto-flow: dense, FLIP). The opening
   itself is done by a stand-in window that animates its real box, so the bar keeps its height and
   the screen inside is never stretched. */
import { MOMENTS, LIVE } from './moments.js'

const $ = (s, r = document) => r.querySelector(s)
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const fine = matchMedia('(hover: hover) and (pointer: fine)')
const DUR = 720
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
const AR = 393 / 852

const wrap = $('.sx-wrap')
const grid = $('.sx-grid')
const pad2 = (n) => String(n).padStart(2, '0')
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

/* ── build ── */
const ICON = {
  prev: '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 3 4.5 7l4 4"/></svg>',
  next: '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 3l4 4-4 4"/></svg>',
  close: '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3.5 3.5l7 7M10.5 3.5l-7 7"/></svg>',
  plus: '<svg viewBox="0 0 10 10" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><path d="M5 1.5v7M1.5 5h7"/></svg>',
}
const N = MOMENTS.length
const BAR = '<span class="rv-bar" aria-hidden="true"><span class="rv-dots"><i></i><i></i><i></i></span><span class="rv-url"><span class="rv-url-in">bundlebox.ai</span></span></span>'
grid.innerHTML = MOMENTS.map((m, i) => {
  const n = pad2(i + 1)
  return `<li class="sx-tile" id="m-${esc(m.id)}" data-i="${i}" data-enter="wait">
  <div class="sx-card"><button class="sx-hit" type="button" aria-expanded="false" aria-controls="${esc(m.id)}-panel" aria-label="${n}, ${esc(m.title)}. Open">
    <span class="rv-frame">${BAR}<span class="sx-view"><img src="/work/bundlebox-consumer-app/media/${esc(m.id)}-t.jpg" srcset="/work/bundlebox-consumer-app/media/${esc(m.id)}-t.jpg 360w, /work/bundlebox-consumer-app/media/${esc(m.id)}.jpg 720w" sizes="(min-width: 768px) 20vw, 30vw" alt="" width="${m.w}" height="${m.h}" decoding="async" loading="${i < 9 ? 'eager' : 'lazy'}" draggable="false"></span></span>
    <span class="rv-cap" aria-hidden="true"><span class="sx-cap-n">${n}</span><span class="sx-cap-t">${esc(m.title)}</span></span>
  </button></div>
  <div class="sx-open" aria-hidden="true"></div>
</li>`
}).join('')
const tiles = [...grid.children]

/* the open screen's words, made when it opens */
function panel(i) {
  const m = MOMENTS[i]
  const tags = (m.tags || []).map((t) => `<p class="sx-label">${esc(t)}</p>`).join('')
  return `<div class="sx-info" id="${esc(m.id)}-panel" role="group" aria-labelledby="${esc(m.id)}-name">
  <div class="sx-text">
    <h2 class="sx-name" id="${esc(m.id)}-name" tabindex="-1">${esc(m.title)}</h2>
    <p class="sx-line">${esc(m.line)}</p>
    <div class="sx-tags">${tags}</div>
    <a class="sx-live" href="${LIVE}" target="_blank" rel="noopener">Check it live <i aria-hidden="true">↗</i></a>
  </div>
  <div class="sx-meta">
    <p class="sx-label"><b>${pad2(i + 1)}</b> / ${pad2(N)}</p>
    <div class="sx-steps">
      <button class="sx-icon" type="button" data-go="-1" aria-label="Previous moment">${ICON.prev}</button>
      <button class="sx-icon" type="button" data-go="1" aria-label="Next moment">${ICON.next}</button>
      <button class="sx-icon" type="button" data-go="0" aria-label="Close">${ICON.close}</button>
    </div>
  </div>
</div>`
}

/* ── sizes ── */
/* ── the layout: four columns, set close (two on a phone) ── */
const LAYOUTS = {
  'close-4': { cols: 4, spread: false, name: '4 columns, close' },
}
const DEFAULT_LAYOUT = 'close-4'
const layout = DEFAULT_LAYOUT
document.documentElement.setAttribute('data-layout', layout)

let L = { cols: 3, colW: 200, pw: 140, row: 360, gx: 32, gy: 40, bar: 28, cap: 30, top: 120, bottom: 24 }
const main = $('.sx')
const clamp = (a, v, b) => Math.max(a, Math.min(b, v))
/* The height the sizes are worked out from. On a phone that is the window with the browser's
   bars showing, whether or not they are: they slide away as the page scrolls, and following
   them resized every window on the page under the reader's thumb. */
const ruler = document.createElement('div')
ruler.style.cssText = 'position:fixed;top:0;width:0;height:100svh;visibility:hidden;pointer-events:none'
document.body.append(ruler)
const viewH = () => (matchMedia('(pointer: coarse)').matches && ruler.offsetHeight) || innerHeight
function measure() {
  const pe = main.parentElement, ps = getComputedStyle(pe)
  const avail = pe.clientWidth - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight)
  const vw = innerWidth, vh = viewH()
  /* the layout in review: three columns spread across the measure, or three or four set close */
  const lay = LAYOUTS[layout] ? layout : DEFAULT_LAYOUT
  const wide = avail >= 600
  const cols = wide ? LAYOUTS[lay].cols : 2
  const spread = wide && LAYOUTS[lay].spread
  const gy = wide ? clamp(28, vw * 0.026, 44) : 22
  const bar = wide ? 28 : 22
  const cap = wide ? 44 : 40
  /* an open screen sits under the paper band the name mark stands on, and clear of the bottom */
  const veil = $('.site-veil') || $('.site-mark-slot')
  const top = clamp(16, (veil ? veil.getBoundingClientRect().bottom : 0) + 16, 170)
  const bottom = vh < 700 ? 14 : 24
  const room = vh - top - bottom
  /* on a phone, two rows of windows, their captions and the gap between them stand in the viewport */
  const byHeight = ((room - gy) / 2 - bar - cap) * AR
  const gxMin = !wide ? 16 : spread ? 40 : clamp(24, vw * 0.03, 60)
  /* the width leads: the windows fill most of the page, and stop only where one of them, bar
     and caption included, would no longer fit in the viewport */
  const across = (Math.min(avail, 1760) * 0.9 - (cols - 1) * gxMin) / cols
  const pw = wide
    ? Math.floor(Math.max(104, Math.min(across, (room - bar - cap) * AR)))
    : Math.floor(clamp(92, byHeight, (avail - (cols - 1) * gxMin) / cols))
  /* the column: as wide as the Website's (its windows share this page's measure), the three
     windows set across it with the outer two on its edges; on a phone the pair sits together */
  let gw, gx
  if (!wide) { gw = Math.floor(avail); gx = Math.min(28, avail - 2 * pw) }
  else if (spread) { gw = Math.floor(Math.min(avail, Math.max(640, pw * 5.3))); gx = (gw - 3 * pw) / 2 }
  /* set close: the windows a gutter apart, and the column only as wide as they are */
  else { gx = gxMin; gw = Math.floor(cols * pw + (cols - 1) * gx) }
  const row = Math.ceil(bar + pw / AR + cap)
  /* the gap between an open screen and its words, and the room the page has outside the column */
  const og = clamp(32, vw * 0.03, 56)
  const outside = Math.max(0, (avail - gw) / 2)
  L = { cols, colW: pw, pw, row, gx, gy, bar, cap, top, bottom, room, gw, og, outside, lay }
  grid.style.setProperty('--og', `${og}px`)
  const st = main.style
  st.setProperty('--gw', `${gw}px`)
  st.setProperty('--bar', `${bar}px`)
  st.setProperty('--cap', `${cap}px`)
  const gs = grid.style
  gs.setProperty('--cols', cols)
  gs.setProperty('--row', `${row}px`)
  gs.setProperty('--gx', `${gx}px`)
  gs.setProperty('--gy', `${gy}px`)
  gs.setProperty('--pw', `${pw}px`)
}

/* ── geometry, relative to the wrap (so scrolling never matters) ── */
function rel(el) {
  const a = el.getBoundingClientRect(), w = wrap.getBoundingClientRect()
  return { x: a.left - w.left, y: a.top - w.top, w: a.width, h: a.height }
}
const box = (r) => ({ left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` })

/* ── pictures ── */
function video(t) {
  const media = $('.sx-view', t)
  let v = $('video', media)
  if (!v) {
    const m = MOMENTS[+t.dataset.i]
    v = document.createElement('video')
    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', disablePictureInPicture: true })
    v.setAttribute('muted', '')
    v.setAttribute('playsinline', '')
    v.setAttribute('aria-hidden', 'true')
    v.setAttribute('tabindex', '-1')
    v.poster = `/work/bundlebox-consumer-app/media/${m.id}-t.jpg`
    v.src = `/work/bundlebox-consumer-app/media/${m.id}.mp4`
    v.addEventListener('playing', () => media.setAttribute('data-playing', ''))
    /* start on the frame the poster shows, so nothing changes when the clip takes over */
    if (m.at) v.addEventListener('loadedmetadata', () => { v.currentTime = m.at }, { once: true })
    media.append(v)
  }
  return v
}
function play(t) {
  if (reduced()) {
    /* no motion unasked: an open moment offers its clip with the player's own controls */
    if (!t.classList.contains('is-open')) return
    const v = video(t)
    v.controls = true
    v.removeAttribute('aria-hidden')
    v.removeAttribute('tabindex')
    v.setAttribute('aria-label', `${MOMENTS[+t.dataset.i].title}, video`)
    v.preload = 'metadata'
    $('.sx-view', t).setAttribute('data-playing', '')
    return
  }
  const v = video(t)
  v.preload = 'auto'
  const p = v.play()
  if (p && p.catch) p.catch(() => {})
}
function pause(t) {
  const v = $('video', t)
  if (!v) return
  v.pause()
  if (v.controls && !t.classList.contains('is-open')) {
    v.controls = false
    $('.sx-view', t).removeAttribute('data-playing')
  }
}
/* the current picture of a tile, as something a stand-in can hold */
function still(t) {
  const v = $('video', t)
  if (v && v.readyState >= 2 && $('.sx-view', t).hasAttribute('data-playing')) {
    const c = document.createElement('canvas')
    c.width = v.videoWidth
    c.height = v.videoHeight
    try { c.getContext('2d').drawImage(v, 0, 0); return c } catch (e) { /* fall through */ }
  }
  const m = MOMENTS[+t.dataset.i]
  const img = new Image()
  img.decoding = 'sync'
  img.src = `/work/bundlebox-consumer-app/media/${m.id}-t.jpg`
  /* the sharp poster takes over as soon as it is there */
  const big = new Image()
  big.onload = () => { img.src = big.src }
  big.src = `/work/bundlebox-consumer-app/media/${m.id}.jpg`
  return img
}

/* the stand-in: a window with the screen's picture in it, its box animated */
function ghost(t, from, to) {
  const g = document.createElement('div')
  g.className = 'sx-ghost'
  g.innerHTML = BAR
  const pic = document.createElement('div')
  pic.className = 'sx-ghost-pic'
  pic.append(still(t))
  g.append(pic)
  wrap.append(g)
  const a = g.animate([box(from), box(to)], { duration: DUR, easing: EASE, fill: 'both' })
  return { el: g, done: a.finished }
}
/* a tile's window: the frame, without its caption */
const frame = (t) => rel($('.rv-frame', t))

/* the open screen: as large as two columns and two rows allow (on a phone, the width and the
   viewport), and the words beside it borrow the air the screen leaves in its columns */
function sizeOpen(t) {
  if (!t.classList.contains('is-open')) {
    t.style.removeProperty('--ow')
    t.style.removeProperty('--span-r')
    t.style.removeProperty('--spill')
    t.style.removeProperty('--oh')
    t.removeAttribute('data-side')
    return
  }
  if (L.cols > 2) {
    /* as tall as the viewport has room for, and never smaller than it was closed; the words take the rest of the measure, and
       where that is too narrow to read they reach out past the column's edge into the page */
    const WORDS = 260
    let ow = Math.floor(Math.max((L.room - L.bar) * AR, L.pw * 1.1))
    const spill = Math.min(L.outside, Math.max(0, ow + L.og + WORDS - L.gw))
    ow = Math.floor(Math.min(ow, L.gw + spill - L.og - WORDS))
    t.style.setProperty('--ow', `${ow}px`)
    t.style.setProperty('--oh', `${Math.ceil(L.bar + ow / AR)}px`)
    t.style.setProperty('--spill', `${Math.floor(spill)}px`)
    t.style.setProperty('--span-r', 1)
  } else {
    /* on a phone the screen leaves room under it for the way out and the name */
    const ow = Math.floor(Math.min(L.gw, (L.room - L.bar - 96) * AR))
    t.style.setProperty('--ow', `${ow}px`)
    t.style.setProperty('--oh', `${Math.ceil(L.bar + ow / AR)}px`)
    t.style.setProperty('--span-r', 1)
    const info = $('.sx-info', t)
    const need = L.bar + ow / AR + 20 + (info ? info.offsetHeight : 0)
    t.style.setProperty('--span-r', Math.max(2, Math.ceil((need + L.gy) / (L.row + L.gy))))
  }
}

/* ── open / close ── */
let open = -1
let running = null
function place(t) {
  /* the row it rests in with nothing open; the open screen takes that row and the next, on the
     side of the grid it stood on. The opener's own row-mates step down past it. */
  const r = rel(t), g = rel(grid)
  const col = Math.round((r.x - g.x) / (L.pw + L.gx)) + 1
  let row = Math.max(1, Math.round((r.y - g.y) / (L.row + L.gy)) + 1)
  /* never after the last full row of the others, so no hole opens above it */
  row = Math.min(row, Math.floor((N - 1) / L.cols) + 1)
  t.style.setProperty('--r0', row)
  t.setAttribute('data-side', L.cols > 2 ? (col > L.cols / 2 + 0.5 ? 'right' : 'left') : 'stack')
}

function settle(complete = false) {
  if (!running) return
  const r = running
  running = null
  r.cancel(complete)
}

/* where the window should be for the open panel to sit whole, under the name mark */
function inView(t) {
  const r = t.getBoundingClientRect()
  if (r.top >= L.top - 1 && r.bottom <= innerHeight - L.bottom + 1) return null
  const room = innerHeight - L.top - L.bottom - r.height
  return Math.max(0, scrollY + r.top - L.top - Math.max(0, room / 2))
}

const LONG = () => (L.pw + L.gx) * 1.2
function setOpen(i, { animate = true, focus = true } = {}) {
  if (i === open) return
  settle()
  const prev = open >= 0 ? tiles[open] : null
  const next = i >= 0 ? tiles[i] : null
  const moving = animate && !reduced()

  for (const t of tiles) if (t.hasAttribute('data-enter')) { io && io.unobserve(t); t.removeAttribute('data-enter') }
  const first = new Map(tiles.map((t) => [t, rel(t)]))
  const fromPrev = prev ? frame(prev) : null
  const fromNext = next ? frame(next) : null
  /* closing near the end would shorten the page under the reader: hold its height until the move is done */
  if (moving) wrap.style.minHeight = `${wrap.offsetHeight}px`
  /* the clip holds still while it flies, so the picture handed over is the picture it lands on */
  if (next && moving) pause(next)

  /* the change itself */
  if (prev) {
    prev.classList.remove('is-open')
    const o = $('.sx-open', prev)
    o.innerHTML = ''
    o.setAttribute('aria-hidden', 'true')
    $('.sx-hit', prev).setAttribute('aria-expanded', 'false')
    sizeOpen(prev)
    pause(prev)
  }
  if (next) {
    place(next)
    next.classList.add('is-open')
    const o = $('.sx-open', next)
    o.innerHTML = panel(i)
    o.removeAttribute('aria-hidden')
    $('.sx-hit', next).setAttribute('aria-expanded', 'true')
    sizeOpen(next)
  }
  grid.classList.toggle('has-open', !!next)
  open = i
  history.replaceState(null, '', next ? `#${next.id}` : location.pathname + location.search)
  if (focus) {
    if (next) $('.sx-name', next).focus({ preventScroll: true })
    else if (prev) $('.sx-hit', prev).focus({ preventScroll: true })
  }
  const target = next ? inView(next) : null

  const after = () => {
    if (next) play(next)
    queueAuto()
    /* a hidden element cannot hold focus, so it is placed again once the panel is shown */
    if (focus && document.activeElement === document.body) {
      if (next) $('.sx-name', next).focus({ preventScroll: true })
      else if (prev) $('.sx-hit', prev).focus({ preventScroll: true })
    }
  }
  if (!moving) {
    wrap.style.minHeight = ''
    if (target != null) window.scrollTo(0, target)
    after()
    return
  }

  const anims = []
  const ghosts = []
  /* the others move from where they were: a short slide, or, for a long trip across the grid,
     a quiet fade into the new place instead of a shuffle across everything else */
  for (const t of tiles) {
    if (t === prev || t === next) continue
    const a = first.get(t), b = rel(t)
    const dx = a.x - b.x, dy = a.y - b.y
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue
    const dist = Math.hypot(dx, dy)
    if (Math.abs(dx) < 2 && dist > LONG()) {
      /* straight down or up past the opened screen: pushed, visibly, from a row's distance away */
      const travel = Math.sign(dy) * Math.min(Math.abs(dy), 2.2 * (L.row + L.gy))
      anims.push(t.animate([{ transform: `translate(0, ${travel}px)` }, { transform: 'none' }],
        { duration: DUR, easing: EASE, fill: 'backwards' }))
    } else if (dist > LONG()) {
      const rest = getComputedStyle(t).opacity
      anims.push(t.animate([{ opacity: 0, transform: 'scale(0.96)' }, { opacity: 0, transform: 'scale(0.96)', offset: 0.28 }, { opacity: rest, transform: 'none' }],
        { duration: DUR, easing: EASE }))
    } else {
      anims.push(t.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
        { duration: DUR - 60, delay: Math.min(60, dist * 0.08), easing: EASE, fill: 'backwards' }))
    }
  }
  if (prev) {
    $('.rv-cap', prev).animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], { duration: DUR, easing: 'ease', fill: 'backwards' })
    ghosts.push(ghost(prev, fromPrev, frame(prev)))
    $('.rv-frame', prev).style.visibility = 'hidden'
  }
  if (next) {
    next.setAttribute('data-animating', '')
    ghosts.push(ghost(next, fromNext, frame(next)))
    next.style.visibility = 'hidden'
  }
  if (target != null) window.scrollTo({ top: target, behavior: 'smooth' })

  let done = false
  const finish = () => {
    if (done) return
    done = true
    for (const g of ghosts) g.el.remove()
    for (const a of anims) a.cancel()
    if (prev) {
      $('.rv-frame', prev).style.visibility = ''
    }
    if (next) { next.style.visibility = ''; next.removeAttribute('data-animating') }
    releaseHeight()
  }
  running = { cancel: (complete) => { finish(); if (complete) after() } }
  Promise.all(ghosts.map((g) => g.done)).then(() => {
    if (done) return
    running = null
    finish()
    after()
  }, () => {})
}

/* let go of the held height; if the page is now shorter than where the reader is, glide up to its end */
function releaseHeight() {
  if (!wrap.style.minHeight) return
  const lost = wrap.offsetHeight - grid.offsetHeight
  const max = document.documentElement.scrollHeight - lost - innerHeight
  if (lost <= 0 || scrollY <= max) { wrap.style.minHeight = ''; return }
  window.scrollTo({ top: max, behavior: reduced() ? 'auto' : 'smooth' })
  let t = 0
  const free = () => { clearTimeout(t); removeEventListener('scrollend', free); wrap.style.minHeight = '' }
  addEventListener('scrollend', free)
  t = setTimeout(free, 900)
}

/* ── input ── */
grid.addEventListener('click', (e) => {
  const hit = e.target.closest('.sx-hit')
  if (hit) { const t = hit.closest('.sx-tile'); if (!t.classList.contains('is-open')) setOpen(+t.dataset.i); return }
  const go = e.target.closest('[data-go]')
  if (go) {
    const d = +go.dataset.go
    if (d === 0) return setOpen(-1)
    return setOpen((open + d + N) % N)
  }
})
addEventListener('keydown', (e) => {
  if (open < 0 || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key !== 'Escape' && e.target.closest && e.target.closest('video, input, textarea, select, [contenteditable]')) return
  if (e.key === 'Escape') { e.preventDefault(); setOpen(-1) }
  else if (e.key === 'ArrowRight') { e.preventDefault(); setOpen((open + 1) % N) }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); setOpen((open - 1 + N) % N) }
})
/* ── a touch screen has nothing to point with: the windows in view play by themselves ──
   Four at most, the ones nearest the middle of the screen, because a phone has only so many
   video decoders. One that has scrolled away gives its decoder back. While a screen is open it
   plays alone. */
const AT_ONCE = 4
const inSight = new Set()
const playing = new Set()
let aq = 0
function autoplay() {
  aq = 0
  if (fine.matches || reduced()) return
  const mid = innerHeight / 2
  const off = (t) => { const r = $('.sx-view', t).getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - mid) }
  const want = new Set(open >= 0 || document.hidden ? [] : [...inSight].sort((a, b) => off(a) - off(b) || a.dataset.i - b.dataset.i).slice(0, AT_ONCE))
  for (const t of playing) if (!want.has(t) && +t.dataset.i !== open) { pause(t); playing.delete(t) }
  for (const t of want) { playing.add(t); if ($('video', t)?.paused !== false) play(t) }
  if (open >= 0 && !running && !document.hidden) play(tiles[open])
}
const queueAuto = () => { if (!aq) aq = requestAnimationFrame(autoplay) }
function unload(t) {
  const v = $('video', t)
  if (!v || t.classList.contains('is-open')) return
  v.pause()
  v.removeAttribute('src')
  v.load()
  v.remove()
  $('.sx-view', t).removeAttribute('data-playing')
}
if (!fine.matches) {
  const sight = new IntersectionObserver((es) => {
    for (const e of es) {
      const t = e.target.closest('.sx-tile')
      if (e.intersectionRatio >= 0.5) inSight.add(t)
      else inSight.delete(t)
    }
    queueAuto()
  }, { threshold: [0, 0.5] })
  const far = new IntersectionObserver((es) => {
    for (const e of es) if (!e.isIntersecting) unload(e.target.closest('.sx-tile'))
  }, { rootMargin: '60% 0px' })
  for (const t of tiles) { const v = $('.sx-view', t); sight.observe(v); far.observe(v) }
  addEventListener('scroll', queueAuto, { passive: true })
  document.addEventListener('visibilitychange', queueAuto)
  /* a phone saving its battery refuses to start a video until the page has been touched */
  addEventListener('touchend', queueAuto, { passive: true })
}

/* pointing at a closed tile plays it */
grid.addEventListener('pointerover', (e) => {
  if (!fine.matches) return
  const t = e.target.closest('.sx-tile')
  if (t && !t.classList.contains('is-open') && !t.contains(e.relatedTarget)) play(t)
})
grid.addEventListener('pointerout', (e) => {
  const t = e.target.closest('.sx-tile')
  if (t && !t.classList.contains('is-open') && !t.contains(e.relatedTarget)) pause(t)
})

/* ── keep the sizes true ── */
let rq = 0
function relayout() {
  measure()
  if (open >= 0) {
    const t = tiles[open]
    t.classList.remove('is-open')
    sizeOpen(t)
    place(t)
    t.classList.add('is-open')
    sizeOpen(t)
    const target = inView(t)
    window.scrollTo(0, target != null ? target : scrollY)
  }
}
let lastW = 0, lastH = 0
function onSize() {
  if (grid.clientWidth === lastW && viewH() === lastH) return
  lastW = grid.clientWidth
  lastH = viewH()
  cancelAnimationFrame(rq)
  rq = requestAnimationFrame(() => { settle(true); relayout() })
}
new ResizeObserver(onSize).observe(wrap)
addEventListener('resize', onSize)
measure()
lastW = grid.clientWidth
lastH = viewH()
/* the first measure can come before the page has its final viewport (a phone's bars, the
   mark's band): take it again once everything has loaded */
addEventListener('load', () => { lastW = -1; onSize() }, { once: true })

/* a link straight to a moment opens it, once the page has finished rising into place */
const start = tiles.findIndex((t) => `#${t.id}` === (window.__deep || location.hash))
if (start >= 0) {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  const rising = document.getAnimations().filter((a) => a.animationName === 'rise').map((a) => a.finished)
  Promise.all(rising).catch(() => {}).then(() => requestAnimationFrame(() => {
    measure()
    setOpen(start, { animate: false, focus: false })
  }))
}

let io = null
/* ── entrance: windows already on screen rise on load, staggered by column; the rest as they arrive ── */
function enter(t, delay) {
  t.style.setProperty('--rv-d', `${delay}ms`)
  t.setAttribute('data-enter', 'go')
  const last = t.querySelector('.rv-cap')
  const end = () => { t.removeAttribute('data-enter'); t.style.removeProperty('--rv-d') }
  setTimeout(end, delay + 1500)
}
if (reduced() || start >= 0) tiles.forEach((t) => t.removeAttribute('data-enter'))
else {
  const firstRow = new Set()
  io = new IntersectionObserver((es) => {
    const now = es.filter((e) => e.isIntersecting).map((e) => e.target)
    now.sort((a, b) => a.dataset.i - b.dataset.i).forEach((t, k) => {
      io.unobserve(t)
      const col = Math.round((rel(t).x - rel(grid).x) / (L.pw + L.gx))
      enter(t, firstRow.size < L.cols * 2 ? (col * 90 + Math.floor(+t.dataset.i / L.cols) * 140) : col * 90)
      firstRow.add(t)
    })
  }, { rootMargin: '0px 0px -8% 0px' })
  tiles.forEach((t) => io.observe(t))
}

/* the shell's scrolled state, for the name mark's veil */
const shell = $('.shell')
const onScroll = () => shell && shell.setAttribute('data-scrolled', String(scrollY > 4))
addEventListener('scroll', onScroll, { passive: true })
onScroll()
