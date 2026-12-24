import { D, FPS, PAGES, PHONE, at, prog, source } from './pages.js';
const OMEGA = 30; // the hand's spring, rad/s: settles in ~0.15 s, no overshoot
/** The rejoin: the gap to the clock closes on an ease-in-out over this long, by the wall clock,
 *  so it lands on time whatever the frame rate, and arrives moving at the clock's own speed. */
const JOIN_MS = 480;
const smoother = (u) => u * u * u * (u * (u * 6 - 15) + 10);
const EDGE = 0.06; // the top and bottom 6% of a window pin the page to its hero and its footer
const KEYS_IDLE = 2500; // after the last key, a page plays on from where the keys left it
const TOLD = 'rv-told';
const wrap = (d) => ((((d + D / 2) % D) + D) % D) - D / 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const edge = (f) => clamp((f - EDGE) / (1 - 2 * EDGE), 0, 1);
export function createReel(root, opts) {
    const phoneQ = window.matchMedia(PHONE);
    const rvfc = 'requestVideoFrameCallback' in HTMLVideoElement.prototype;
    const still = opts.still;
    /* On a touch screen each window simply plays while it is in view. A phone often fetches
       nothing past the header until play() is called, so waiting for it to be ready can wait for
       ever; and its decoder stutters on every seek and change of rate, so nothing there is held
       to the shared clock, which one window at a time gives no way to see. */
    const touch = !window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const pick = (w, i) => source(PAGES[i].key, phoneQ.matches, w.view.clientWidth * Math.min(2, window.devicePixelRatio || 1));
    /* The pointer's hint ("Scroll · Open") is said once a session, then it is just "Open". */
    let told = false;
    try {
        told = sessionStorage.getItem(TOLD) === '1';
    }
    catch { }
    if (!told)
        root.setAttribute('data-tell', '');
    const wins = [...root.querySelectorAll('.rv-win')].map((a, i) => {
        const video = a.querySelector('video');
        video.muted = true;
        video.defaultMuted = true;
        video.playsInline = true;
        const view = a.querySelector('.rv-view');
        return {
            i,
            a,
            view,
            video,
            line: a.querySelector('.rv-line'),
            thumb: a.querySelector('.rv-thumb'),
            tag: a.querySelector('.rv-tag'),
            mode: still ? 'still' : 'clock',
            seen: false,
            near: false,
            src: pick({ view }, i),
            x: 0,
            v: 0,
            goal: 0,
            f0: 0,
            p0: 0,
            shown: 0,
            movedAt: -1e9,
            y: 0,
            rate: 1,
            j0: 0,
            m0: 0,
            off: 0,
            tw: 0,
            th: 0,
            lastP: -1,
            track: 0,
            waiting: false,
        };
    });
    /* ── drawing: the hairline and the thumb, by transform, only when the place moved ── */
    const draw = (w, p) => {
        if (Math.abs(p - w.lastP) < 1e-4)
            return;
        w.lastP = p;
        w.line.style.transform = `translate3d(calc(${((p - 1) * 100).toFixed(3)}% + 2px), 0, 0)`;
        w.thumb.style.transform = `translate3d(0, ${(p * w.track).toFixed(1)}px, 0)`;
    };
    const measure = () => {
        for (const w of wins) {
            w.track = Math.max(0, w.view.clientHeight - 6 - w.thumb.offsetHeight);
            const p = w.lastP;
            w.lastP = -1;
            draw(w, Math.max(0, p));
        }
    };
    const ro = new ResizeObserver(measure);
    for (const w of wins)
        ro.observe(w.view);
    /* ── the clock ─────────────────────────────────────────────────────────── */
    let started = false;
    let base = 0;
    let anchor = 0;
    let running = false;
    const now = () => performance.now();
    const clock = () => (running ? (base + (now() - anchor) / 1000) % D : base);
    const runClock = (on) => {
        if (on === running)
            return;
        if (on)
            anchor = now();
        else
            base = clock();
        running = on;
    };
    /* ── media ─────────────────────────────────────────────────────────────── */
    /** near: fetch the header only. eager (in view, or under the hand): fetch it all. */
    const load = (w, eager = false) => {
        const v = w.video;
        if (!v.getAttribute('src')) {
            v.preload = eager ? 'auto' : 'metadata';
            v.src = w.src;
        }
        else if (eager && v.preload !== 'auto') {
            v.preload = 'auto';
        }
    };
    const ready = (w) => w.view.setAttribute('data-ready', '');
    const play = (w) => {
        const p = w.video.play();
        if (p)
            p.catch(() => { });
    };
    for (const w of wins) {
        const v = w.video;
        const onFrame = (_, meta) => {
            w.shown = meta.mediaTime;
            // a frame the decoder shows on its own while loading is not a reason to cover the poster
            if (!v.paused || w.mode !== 'clock')
                ready(w);
            if (w.mode === 'clock' || w.mode === 'still') {
                draw(w, prog(w.shown));
                if (w.mode === 'clock' && started && w.seen && !v.paused)
                    drift(w, clock());
            }
            v.requestVideoFrameCallback(onFrame);
        };
        if (rvfc)
            v.requestVideoFrameCallback(onFrame);
        v.addEventListener('playing', () => ready(w));
        v.addEventListener('seeked', () => ready(w));
    }
    /** Keep a playing window on the clock: ease playbackRate for small drift; glide back if far. */
    function drift(w, M) {
        if (touch)
            return;
        const v = w.video;
        const d = wrap(M - v.currentTime);
        if (Math.abs(d) >= 1.5) {
            // knocked far out of step (a stalled decoder, a slow tab): glide back
            w.rate = 1;
            v.playbackRate = 1;
            startJoin(w, v.currentTime);
            return;
        }
        const rate = Math.abs(d) < 1.2 / FPS ? 1 : clamp(1 + 0.35 * d, 0.85, 1.25);
        if (Math.abs(rate - w.rate) > 0.01) {
            w.rate = rate;
            v.playbackRate = rate;
        }
    }
    /* Phone ⇄ desktop: a window keeps its place and swaps to the cut made for the new size. */
    const swap = () => {
        for (const w of wins) {
            const src = pick(w, w.i);
            if (src === w.src)
                continue;
            w.src = src;
            const v = w.video;
            if (!v.getAttribute('src'))
                continue;
            const back = w.mode === 'clock' ? -1 : v.currentTime;
            const wasPlaying = !v.paused;
            v.src = src;
            v.addEventListener('loadedmetadata', () => {
                v.currentTime = back < 0 ? clock() : back;
                if (wasPlaying || (w.mode === 'clock' && started && w.seen))
                    play(w);
            }, { once: true });
        }
    };
    /* Start together: once every window on screen can play through (or 2.5 s, whichever first). */
    let waitSince = 0;
    const tryStart = () => {
        if (started || still)
            return;
        const vis = wins.filter((w) => w.seen);
        if (!vis.length)
            return;
        waitSince || (waitSince = now());
        const ok = touch || vis.every((w) => w.video.readyState >= 3);
        if (!ok && now() - waitSince < 2500)
            return;
        started = true;
        base = 0;
        running = false;
        for (const w of vis) {
            if (w.mode !== 'clock')
                continue;
            if (!touch && w.video.readyState >= 3) {
                w.video.currentTime = 0;
                play(w);
            }
            else
                sync(w); // a slow one keeps its poster, and fades in at the clock's frame
        }
        runClock(true);
    };
    /** Put a window on the clock: now if it can play, else as soon as it can (on its poster
     *  until then, so the late one never shows a catch-up). */
    function sync(w) {
        if (touch) {
            play(w);
            return;
        }
        if (w.video.readyState >= 3) {
            w.waiting = false;
            rejoin(w);
            return;
        }
        if (w.waiting)
            return;
        w.waiting = true;
        w.video.addEventListener('canplay', () => {
            if (!w.waiting)
                return;
            w.waiting = false;
            if (w.mode === 'clock' && started && w.seen && !document.hidden)
                rejoin(w);
        }, { once: true });
    }
    /** Straight along the page to where the clock is: never round the loop's seam, which would
     *  cut to the footer and scroll back up. */
    const startJoin = (w, from) => {
        w.mode = 'join';
        w.video.pause();
        w.j0 = now();
        w.m0 = clock();
        w.off = w.m0 - from;
        w.x = from;
        w.v = 0;
        kick();
    };
    const rejoin = (w) => {
        w.mode = 'clock';
        w.rate = 1;
        w.video.playbackRate = 1;
        w.video.currentTime = clock();
        play(w);
    };
    /* ── visibility: near → header; seen → the whole file, and it plays ────── */
    const nearIO = new IntersectionObserver((es) => {
        for (const e of es) {
            const w = wins.find((x) => x.a === e.target);
            if (w && e.isIntersecting && !w.near) {
                w.near = true;
                load(w);
            }
        }
    }, { rootMargin: '25% 0px' });
    const seenIO = new IntersectionObserver((es) => {
        for (const e of es) {
            const w = wins.find((x) => x.a === e.target);
            if (!w)
                continue;
            w.seen = e.isIntersecting;
            if (!w.seen) {
                if (w.mode === 'keys')
                    release(w);
                if (w.mode === 'join')
                    w.mode = 'clock';
                if (w.mode === 'clock')
                    w.video.pause();
            }
            else {
                if (!still)
                    load(w, true);
                if (started && w.mode === 'clock' && !document.hidden)
                    sync(w);
            }
        }
        const any = wins.some((w) => w.seen);
        if (started)
            runClock(any && !document.hidden);
        if (any)
            kick();
    }, { threshold: 0.2 }); // a row that only peeks over the fold stays on its poster
    for (const w of wins) {
        nearIO.observe(w.a);
        seenIO.observe(w.a);
    }
    /* ── the hand ──────────────────────────────────────────────────────────── */
    const frac = (w, clientY) => {
        const r = w.view.getBoundingClientRect();
        return edge((clientY - r.top) / r.height);
    };
    /* The place you came in at holds the page where it was; above it maps to the hero, below
       it to the footer. Continuous, monotonic, and the whole height still covers the page. */
    const aim = (w, clientY) => {
        const g = frac(w, clientY);
        const a = clamp(w.f0, 0.02, 0.98);
        const p = g <= a ? (w.p0 * g) / a : w.p0 + ((1 - w.p0) * (g - a)) / (1 - a);
        w.goal = at(p);
    };
    const take = (w, mode) => {
        load(w, true);
        w.a.toggleAttribute('data-hand', mode === 'hand');
        w.a.toggleAttribute('data-keys', mode === 'keys');
        if (w.mode === 'hand' || w.mode === 'keys' || w.mode === 'join') {
            if (w.mode === 'join') {
                w.v = 0;
                w.goal = w.x;
            }
            w.mode = mode; // a rejoin in flight is simply taken over from where it is
            return;
        }
        w.video.pause();
        w.x = w.video.currentTime || w.shown;
        w.v = 0;
        w.goal = w.x;
        w.mode = mode;
        kick();
    };
    function release(w) {
        if (w.mode !== 'hand' && w.mode !== 'keys')
            return;
        w.waiting = false;
        w.a.removeAttribute('data-hand');
        w.a.removeAttribute('data-keys');
        if (still) {
            w.mode = 'still';
            return;
        }
        w.rate = 1;
        w.video.playbackRate = 1;
        if (started && w.seen && !document.hidden && Math.abs(wrap(clock() - w.x)) >= 1.5) {
            // far from its siblings: glide back to them (tick() hands it to the clock on landing)
            startJoin(w, w.x);
        }
        else {
            // near: play on from the exact frame it was left on; playbackRate takes out the rest
            w.mode = 'clock';
            if (started && w.seen && !document.hidden)
                play(w);
            else if (!started)
                tryStart();
        }
        kick();
    }
    const fine = (e) => e.pointerType === 'mouse' || e.pointerType === 'pen';
    const offs = [];
    const on = (el, k, f, o) => {
        el.addEventListener(k, f, o);
        offs.push(() => el.removeEventListener(k, f, o));
    };
    let hovered = null;
    for (const w of wins) {
        on(w.view, 'pointerenter', (e) => {
            if (!fine(e))
                return;
            hovered = w;
            take(w, 'hand');
            w.y = e.clientY;
            w.f0 = frac(w, e.clientY);
            w.p0 = prog(w.x);
            w.goal = at(w.p0);
            place(w, e);
        });
        on(w.view, 'pointermove', (e) => {
            if (!fine(e) || w.mode !== 'hand')
                return;
            w.y = e.clientY;
            aim(w, e.clientY);
            place(w, e);
            kick();
        }, { passive: true });
        on(w.view, 'pointerleave', (e) => {
            if (!fine(e))
                return;
            if (hovered === w)
                hovered = null;
            if (!told && w.mode === 'hand') {
                told = true;
                root.removeAttribute('data-tell');
                try {
                    sessionStorage.setItem(TOLD, '1');
                }
                catch { }
            }
            if (document.activeElement === w.a && w.mode === 'keys')
                return;
            release(w);
        });
        on(w.a, 'keydown', (e) => {
            const step = e.shiftKey ? 0.25 : 0.1;
            let to = null;
            const p = prog(w.mode === 'hand' || w.mode === 'keys' ? w.goal : w.shown);
            if (e.key === 'ArrowDown')
                to = p + step;
            else if (e.key === 'ArrowUp')
                to = p - step;
            else if (e.key === 'Home')
                to = 0;
            else if (e.key === 'End')
                to = 1;
            if (to === null)
                return;
            e.preventDefault();
            take(w, 'keys');
            w.goal = at(to);
            w.movedAt = now();
            kick();
        });
        on(w.a, 'blur', () => {
            if (w.mode === 'keys' && hovered !== w)
                release(w);
        });
    }
    /* The page scrolls under a resting pointer: the pointer has moved within the window. */
    on(window, 'scroll', () => {
        if (hovered && hovered.mode === 'hand') {
            aim(hovered, hovered.y);
            kick();
        }
    }, { passive: true });
    /* A phone saving its battery refuses to start a video until the page has been touched. */
    if (touch)
        on(window, 'touchend', () => {
            for (const w of wins)
                if (started && w.seen && w.mode === 'clock' && w.video.paused)
                    play(w);
        }, { passive: true });
    on(phoneQ, 'change', swap);
    /* A background tab keeps nothing decoding; on return, everyone is put back on the clock. */
    on(document, 'visibilitychange', () => {
        if (!started)
            return;
        if (document.hidden) {
            runClock(false);
            for (const w of wins) {
                if (w.mode === 'join')
                    w.mode = 'clock';
                if (w.mode === 'clock')
                    w.video.pause();
            }
        }
        else {
            const any = wins.some((w) => w.seen);
            runClock(any);
            for (const w of wins)
                if (w.mode === 'clock' && w.seen)
                    sync(w);
            kick();
        }
    });
    /* The "Open" tag rides with the pointer, set directly (no easing: the crosshair has none).
       It sits 16px below and right of the crosshair, and flips to the other side of it near
       the window's right or bottom edge, so it is never cut by the frame. */
    function place(w, e) {
        const r = w.view.getBoundingClientRect();
        if (!w.tw) {
            w.tw = w.tag.offsetWidth;
            w.th = w.tag.offsetHeight;
        }
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        const dx = x + 16 + w.tw > r.width - 6 ? -(w.tw + 12) : 16;
        const dy = y + 16 + w.th > r.height - 6 ? -(w.th + 12) : 16;
        w.tag.style.transform = `translate3d(${(x + dx).toFixed(1)}px, ${(y + dy).toFixed(1)}px, 0)`;
    }
    /* ── the frame loop ────────────────────────────────────────────────────── */
    let raf = 0;
    let last = 0;
    function kick() {
        if (!raf) {
            last = now();
            raf = requestAnimationFrame(tick);
        }
    }
    function tick(t) {
        raf = 0;
        const dt = Math.min(1 / 20, Math.max(0, (t - last) / 1000));
        last = t;
        let busy = false;
        tryStart();
        const M = clock();
        for (const w of wins) {
            const v = w.video;
            if (w.mode === 'hand' || w.mode === 'keys' || w.mode === 'join') {
                const join = w.mode === 'join';
                busy = true;
                if (join) {
                    if (t - w.j0 >= JOIN_MS) {
                        // landed on the clock's own frame: the video takes it from here
                        rejoin(w);
                        draw(w, prog(M));
                        continue;
                    }
                    // the clock, unwrapped since the rejoin began, minus what is left of the gap
                    const u = Math.min(1, (t - w.j0) / JOIN_MS);
                    w.x = w.m0 + (t - w.j0) / 1000 - w.off * (1 - smoother(u));
                }
                else {
                    // critically damped spring toward the goal (exact solution, frame-rate independent)
                    const e0 = w.x - w.goal;
                    const k = (w.v + OMEGA * e0) * dt;
                    const ex = Math.exp(-OMEGA * dt);
                    w.x = w.goal + (e0 + k) * ex;
                    w.v = (w.v - OMEGA * k) * ex;
                    if (Math.abs(w.x - w.goal) < 1e-4 && Math.abs(w.v) < 1e-3) {
                        w.x = w.goal;
                        w.v = 0;
                    }
                    if (Math.abs(w.v) > 0.01)
                        w.movedAt = t;
                    if (w.mode === 'keys' && t - w.movedAt > KEYS_IDLE) {
                        // the keys have been still a while: play on from this frame (focus stays put)
                        release(w);
                        continue;
                    }
                }
                // one seek in flight at a time: the decoder is never queued behind stale frames
                if (v.readyState >= 1 && !v.seeking && Math.abs(v.currentTime - w.x) > 0.5 / FPS) {
                    v.currentTime = clamp(w.x, 0, D - 0.5 / FPS);
                    if (!join)
                        w.movedAt = t;
                }
                draw(w, prog(w.x));
            }
            else if (!rvfc) {
                // no video-frame callback: read the playing frame here instead
                w.shown = v.currentTime;
                if (w.mode === 'clock' && started && w.seen && v.readyState >= 1 && !v.paused)
                    drift(w, M);
                if (!v.paused)
                    busy = true;
                draw(w, prog(w.shown));
            }
            const live = t - w.movedAt < 900;
            if (live !== w.thumb.hasAttribute('data-on'))
                w.thumb.toggleAttribute('data-on', live);
            if (live)
                busy = true;
        }
        const waiting = !started && !still && wins.some((w) => w.seen);
        if (busy || waiting)
            raf = requestAnimationFrame(tick);
    }
    kick();
    return {
        destroy() {
            cancelAnimationFrame(raf);
            ro.disconnect();
            nearIO.disconnect();
            seenIO.disconnect();
            offs.forEach((f) => f());
            for (const w of wins) {
                w.video.pause();
                w.video.removeAttribute('src');
                w.video.load();
            }
        },
    };
}
