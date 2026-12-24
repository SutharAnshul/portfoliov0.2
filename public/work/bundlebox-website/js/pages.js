/**
 * The four pages, and the one clock their recordings share.
 *
 * Every recording is the same 20 s at 30 fps (public/work/bundlebox-studio/reveal/meta.json),
 * scrolled on one curve: a still second on the hero, a 1.2 s ease in, a constant glide,
 * a 1.2 s ease out, a still second on the footer. Each page is recorded twice, at the
 * viewport it is shown for: a 1440 × 900 desktop (encoded at 1600 and 960 wide) and a
 * 390 × 700 phone, in its own mobile layout. `scroll` is each page's scrollable height in
 * that recording, so the overlay scrollbar is drawn at the real page's proportion.
 */
export const DIR = '/work/bundlebox-website/r';
export const PAGES = [
    { key: 'residents', name: 'Residents', url: 'bundlebox.ai', href: 'https://bundlebox.ai/', ground: '#0D0D0F', dark: true, scroll: 14529, scrollM: 10539 },
    { key: 'marketplace', name: 'Marketplace', url: 'bundlebox.ai/marketplace', href: 'https://bundlebox.ai/marketplace', ground: '#FDFDFC', dark: false, scroll: 7292, scrollM: 8338 },
    { key: 'movers', name: 'Movers Platform', url: 'bundlebox.ai/movers', href: 'https://bundlebox.ai/movers', ground: '#FEFEFE', dark: false, scroll: 8529, scrollM: 9098 },
    { key: 'survey', name: 'AI Survey', url: 'bundlebox.ai/ai-survey', href: 'https://bundlebox.ai/ai-survey', ground: '#FFFFFF', dark: false, scroll: 13930, scrollM: 10996 },
];
/** Desktop recording viewport, and the phone one. */
export const W = 1440;
export const H = 900;
export const WM = 390;
export const HM = 700;
/** Below this width the grid is one column. */
export const ONECOL = '(max-width: 767px)';
/** Below this one it shows the phone recordings: between the two (a tablet, a narrow panel) a
 *  window is a column wide, which is a desktop page's width, not a phone's. */
export const PHONE = '(max-width: 559px)';
/** Pages whose 1600 cut is not in r/ yet: they play the 960 cut at every size. Add
 *  r/marketplace.mp4 and empty this set to bring it back. */
const NO_1600 = new Set(['marketplace']);
/** The file for a window: the phone cut, or the desktop cut sized to the window. `devicePx` is
 *  its CSS width × min(DPR, 2). The 960 cut serves up to ~1.17× upscale (a 1920 × 1080 laptop's
 *  windows at DPR 2); past that, the 1600 cut, so the UI type in the pages stays crisp. */
export function source(key, phone, devicePx) {
    return `${DIR}/${key}${phone ? '-m' : devicePx > 1120 && !NO_1600.has(key) ? '' : '-s'}.mp4`;
}
/** A blurred 24px (16px on phone) thumbnail of each poster, inlined: the window holds a picture
 *  from the first paint, so the entrance never unmasks an empty box. */
export const LQIP = {
    residents: {
        d: 'data:image/jpeg;base64,/9j/2wBDAAgMDA4MDhAQEBAQEBMSExQUFBMTExMUFBQVFRUZGRkVFRUUFBUVGBgZGRscGxoaGRocHB4eHiQkIiIqKiszMz7/xABiAAEAAwEAAAAAAAAAAAAAAAADAQQHBQEBAQAAAAAAAAAAAAAAAAAAAAEQAAICAQQBBQEAAAAAAAAAAAIBIREDQRIAMVEysXEjBBMRAQEBAQEAAAAAAAAAAAAAAAABEUEh/8AAEQgADwAYAwESAAISAAMSAP/aAAwDAQACEQMRAD8AwwMZ5ETXpCSeg31fy44mLIeNw1T7FqxLxuFw67V9PkLNRZ4ss/zUqxu9ZfvL5IsPqSDHeMt25iT/AKW00JpltYxUJQ54MJnRzmmq8Oe+NkIzpNwrQrRW7pLRXwYiv//Z',
        m: 'data:image/jpeg;base64,/9j/2wBDAAgMDA4MDhAQEBAQEBMSExQUFBMTExMUFBQVFRUZGRkVFRUUFBUVGBgZGRscGxoaGRocHB4eHiQkIiIqKiszMz7/xABrAAEBAQEBAAAAAAAAAAAAAAAEBQMBBwEBAQEBAAAAAAAAAAAAAAAAAgEDABAAAgEDBAEEAwEAAAAAAAAAAgEDEQAhMSISBEGBURNCwSNhMhEAAwEBAAMBAAAAAAAAAAAAAAERIRICkcFR/8AAEQgAHQAQAwESAAISAAMSAP/aAAwDAQACEQMRAD8A8jhiCcNxgLXuQjhLH1z583gcM0EUchLiMtWCaySX2VV/n+2iXYUp2WMIw2yCWdFV+teP5s3FkLKq20r4eXT1viXYVpr89oJTi7qYRR9iFdgIy27iAkHkBIdE3l4buYpCSVl+LtThoJPJF9AOk7ScXxRxDGLrywJEX7GQ7mPJcU+OuUrD8mHWrqsbtH76Zsc7W3gzTrJhmf/Z',
    },
    marketplace: {
        d: 'data:image/jpeg;base64,/9j/2wBDABALDA4MChAODQ4SERATGCgaGBYWGDEjJR0oOjM9PDkzODdASFxOQERXRTc4UG1RV19iZ2hnPk1xeXBkeFxlZ2P/2wBDARESEhgVGC8aGi9jQjhCY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2P/wAARCAAPABgDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAMEBv/EAB4QAAICAgIDAAAAAAAAAAAAAAECABESQQMTIjFC/8QAFAEBAAAAAAAAAAAAAAAAAAAAAP/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/AN8wsGjRO5Mjcr8rp5Lj9FRRlR9RHXixeyd1AcoIAs2RuEEbJbhA/9k=',
        m: 'data:image/jpeg;base64,/9j/2wBDABALDA4MChAODQ4SERATGCgaGBYWGDEjJR0oOjM9PDkzODdASFxOQERXRTc4UG1RV19iZ2hnPk1xeXBkeFxlZ2P/2wBDARESEhgVGC8aGi9jQjhCY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2P/wAARCAAdABADASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAQIFBv/EACMQAAICAQMDBQAAAAAAAAAAAAECAxEABAUhEhMiMTJBcYH/xAAVAQEBAAAAAAAAAAAAAAAAAAAAAf/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/ANzI4gIs0D+4YpO7yCCB68ZI1G6zmco21allVqDUK+8rQoEPitA8mhhQmnKOAF4Pzjo7H3ADCyhhRF4rL0jxwj//2Q==',
    },
    movers: {
        d: 'data:image/jpeg;base64,/9j/2wBDABALDA4MChAODQ4SERATGCgaGBYWGDEjJR0oOjM9PDkzODdASFxOQERXRTc4UG1RV19iZ2hnPk1xeXBkeFxlZ2P/2wBDARESEhgVGC8aGi9jQjhCY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2P/wAARCAAPABgDASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAEEBv/EABwQAAIDAQEBAQAAAAAAAAAAAAECABESA2ExUf/EABQBAQAAAAAAAAAAAAAAAAAAAAD/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwDeveTir9kadur9m5o6ll+2DLCDEKswGl5G615CAB/YQP/Z',
        m: 'data:image/jpeg;base64,/9j/2wBDABALDA4MChAODQ4SERATGCgaGBYWGDEjJR0oOjM9PDkzODdASFxOQERXRTc4UG1RV19iZ2hnPk1xeXBkeFxlZ2P/2wBDARESEhgVGC8aGi9jQjhCY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2P/wAARCAAdABADASIAAhEBAxEB/8QAGAAAAgMAAAAAAAAAAAAAAAAAAQUAAwb/xAAfEAABAwQDAQAAAAAAAAAAAAABAAIRAwQSIQUxcWH/xAAUAQEAAAAAAAAAAAAAAAAAAAAB/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8A3Lnim47gfQUW1MjEyPEquOa401jTddgOBxI32mNFmB04+Sgi61t3Ok0mT3OIVjQG9Iu1KgMkBIf/2Q==',
    },
    survey: {
        d: 'data:image/jpeg;base64,/9j/2wBDABALDA4MChAODQ4SERATGCgaGBYWGDEjJR0oOjM9PDkzODdASFxOQERXRTc4UG1RV19iZ2hnPk1xeXBkeFxlZ2P/2wBDARESEhgVGC8aGi9jQjhCY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2P/wAARCAAPABgDASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAMEAgb/xAAcEAACAwEBAQEAAAAAAAAAAAABAgADERIxISL/xAAVAQEBAAAAAAAAAAAAAAAAAAAAAf/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/AO+YHk84GkVdlz2vWtg6T3UIllmhfz7FqrndY/YU1dwdZsJmpSoIY7CEf//Z',
        m: 'data:image/jpeg;base64,/9j/2wBDABALDA4MChAODQ4SERATGCgaGBYWGDEjJR0oOjM9PDkzODdASFxOQERXRTc4UG1RV19iZ2hnPk1xeXBkeFxlZ2P/2wBDARESEhgVGC8aGi9jQjhCY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2P/wAARCAAdABADASIAAhEBAxEB/8QAGQAAAgMBAAAAAAAAAAAAAAAAAgUAAQMG/8QAIRABAAICAgAHAAAAAAAAAAAAAQIDABEFEgQiIzFBYXH/xAAVAQEBAAAAAAAAAAAAAAAAAAAAAf/EABURAQEAAAAAAAAAAAAAAAAAAAAh/9oADAMBAAIRAxEAPwDt5X11zQmH7vLh4iE5kew7+sUX8zx5fKtpt7Eur6Km8bVU1kx6R37nlwsRtFdVjp+cKU5AMYa3mhWGFowj/9k=',
    },
};
export const D = 20;
export const FPS = 30;
export const HOLD0 = 1;
export const HOLD1 = 1;
const RAMP = 1.2;
/** Recording time (s) → how far down the page it is (0–1). The recorder's own curve. */
export function prog(t) {
    const g = D - HOLD0 - HOLD1;
    const s = t - HOLD0;
    if (s <= 0)
        return 0;
    if (s >= g)
        return 1;
    const vmax = 1 / (g - RAMP);
    if (s < RAMP)
        return (vmax * s * s) / (2 * RAMP);
    if (s > g - RAMP) {
        const u = g - s;
        return 1 - (vmax * u * u) / (2 * RAMP);
    }
    return vmax * (RAMP / 2) + vmax * (s - RAMP);
}
/* Its inverse, by table: a place on the page (0–1) → the moment the recording is there. */
const N = 2048;
const T = new Float32Array(N + 1);
for (let i = 0; i <= N; i++)
    T[i] = prog(HOLD0 + (i / N) * (D - HOLD0 - HOLD1));
export function at(p) {
    const q = Math.min(1, Math.max(0, p));
    let lo = 0;
    let hi = N;
    while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        if (T[m] < q)
            lo = m;
        else
            hi = m;
    }
    const a = T[lo];
    const b = T[hi];
    const f = b > a ? (q - a) / (b - a) : 0;
    return HOLD0 + ((lo + f) / N) * (D - HOLD0 - HOLD1);
}
