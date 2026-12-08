import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, Download, Expand, Minus, Plus, RotateCcw, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSite } from '../context';
import { gsap, prefersReducedMotion } from './gsap';

export type LightboxItem = { src: string; alt?: string };

const EVENT = 'dty:lightbox';
const MIN = 1;
const MAX = 5;

/** Opens the full-screen image viewer with a set of images, starting at `index`. */
export function openLightbox(items: LightboxItem[], index = 0) {
    if (!items.length) return;
    window.dispatchEvent(new CustomEvent(EVENT, { detail: { items, index } }));
}

/** Images that should open in the viewer: content images inside <main>, not tiny icons or decorative ones. */
function zoomable(img: HTMLImageElement) {
    if (img.closest('[data-no-zoom]')) return false;
    const r = img.getBoundingClientRect();
    return r.width >= 60 && r.height >= 60 && !!(img.currentSrc || img.src);
}

/** Finds the image the user clicked, even when an overlay or caption sits on top of it. */
function imageAt(e: MouseEvent, root: HTMLElement): HTMLImageElement | null {
    const target = e.target as HTMLElement;
    if (target instanceof HTMLImageElement) return target;
    return (
        (document.elementsFromPoint(e.clientX, e.clientY).find((el) => el instanceof HTMLImageElement && root.contains(el)) as HTMLImageElement) ??
        null
    );
}

function isImageHref(href: string | null) {
    return !!href && /\.(jpe?g|png|webp|gif|avif)(\?.*)?$/i.test(href);
}

/**
 * Makes every content image inside `root` clickable. Images inside internal links keep
 * navigating; links that point straight at an image file open in the viewer instead.
 */
export function useImageZoom(root: React.RefObject<HTMLElement | null>, key: string) {
    useEffect(() => {
        const el = root.current;
        if (!el) return;
        const onClick = (e: MouseEvent) => {
            if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
            const target = e.target as HTMLElement;
            const control = target.closest('button, input, select, textarea, label, [role="button"], [data-no-zoom]');
            if (control) return;
            const link = target.closest('a');
            if (link && !isImageHref(link.getAttribute('href'))) return;
            const img = imageAt(e, el);
            if (!img || !zoomable(img)) return;
            const link2 = img.closest('a');
            if (link2 && !isImageHref(link2.getAttribute('href'))) return;
            e.preventDefault();
            const seen = new Set<string>();
            const items: LightboxItem[] = [];
            el.querySelectorAll('img').forEach((i) => {
                const a = i.closest('a');
                if (a && !isImageHref(a.getAttribute('href'))) return;
                if (!zoomable(i)) return;
                const src = (a && isImageHref(a.getAttribute('href')) ? a.href : '') || i.currentSrc || i.src;
                if (seen.has(src)) return;
                seen.add(src);
                items.push({ src, alt: i.alt });
            });
            const own = (link2 && isImageHref(link2.getAttribute('href')) ? link2.href : '') || img.currentSrc || img.src;
            openLightbox(
                items,
                Math.max(
                    0,
                    items.findIndex((i) => i.src === own),
                ),
            );
        };
        el.addEventListener('click', onClick);
        el.classList.add('zoomable-root');
        return () => el.removeEventListener('click', onClick);
    }, [root, key]);
}

export default function Lightbox() {
    const { u, dir } = useSite();
    const [items, setItems] = useState<LightboxItem[]>([]);
    const [index, setIndex] = useState(0);
    const [open, setOpen] = useState(false);
    const [scale, setScale] = useState(1);
    const [hint, setHint] = useState(true);

    const root = useRef<HTMLDivElement>(null);
    const stage = useRef<HTMLDivElement>(null);
    const imgWrap = useRef<HTMLDivElement>(null);
    const thumbs = useRef<HTMLDivElement>(null);
    const view = useRef({ s: 1, x: 0, y: 0 });
    const pointers = useRef(new Map<number, { x: number; y: number }>());
    const gesture = useRef<{ startX: number; startY: number; x: number; y: number; dist: number; s: number; moved: boolean } | null>(null);
    const lastTap = useRef(0);

    const apply = useCallback((animate = false) => {
        const { s, x, y } = view.current;
        if (!imgWrap.current) return;
        if (animate && !prefersReducedMotion()) gsap.to(imgWrap.current, { x, y, scale: s, duration: 0.35, ease: 'power3.out', overwrite: true });
        else gsap.set(imgWrap.current, { x, y, scale: s, overwrite: true });
        setScale(s);
    }, []);

    /** Keep the zoomed image from being dragged off screen. */
    const clamp = useCallback(() => {
        const v = view.current;
        const box = stage.current?.getBoundingClientRect();
        const img = imgWrap.current?.querySelector('img');
        if (!box || !img) return;
        const w = img.offsetWidth * v.s;
        const h = img.offsetHeight * v.s;
        const mx = Math.max(0, (w - box.width) / 2);
        const my = Math.max(0, (h - box.height) / 2);
        v.x = Math.min(mx, Math.max(-mx, v.x));
        v.y = Math.min(my, Math.max(-my, v.y));
    }, []);

    /** Zoom to `s`, keeping the point (cx, cy) in screen coordinates still. */
    const zoomTo = useCallback(
        (s: number, cx?: number, cy?: number, animate = true) => {
            const v = view.current;
            const box = stage.current?.getBoundingClientRect();
            const next = Math.min(MAX, Math.max(MIN, s));
            if (box && cx !== undefined && cy !== undefined) {
                const ox = cx - (box.left + box.width / 2);
                const oy = cy - (box.top + box.height / 2);
                v.x = ox - ((ox - v.x) * next) / v.s;
                v.y = oy - ((oy - v.y) * next) / v.s;
            }
            v.s = next;
            if (next === 1) {
                v.x = 0;
                v.y = 0;
            }
            clamp();
            apply(animate);
            setHint(false);
        },
        [apply, clamp],
    );

    const reset = useCallback(() => {
        view.current = { s: 1, x: 0, y: 0 };
        apply(true);
    }, [apply]);

    const go = useCallback(
        (delta: number) => {
            if (items.length < 2) return;
            const next = (index + delta + items.length) % items.length;
            view.current = { s: 1, x: 0, y: 0 };
            apply(false);
            setIndex(next);
            if (imgWrap.current && !prefersReducedMotion()) {
                const from = (dir === 'rtl' ? -delta : delta) * 60;
                gsap.fromTo(imgWrap.current, { x: from, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: 'expo.out' });
            }
        },
        [items.length, index, apply, dir],
    );

    const close = useCallback(() => {
        const done = () => {
            setOpen(false);
            document.documentElement.style.overflow = '';
        };
        if (root.current && !prefersReducedMotion()) gsap.to(root.current, { opacity: 0, duration: 0.25, ease: 'power2.in', onComplete: done });
        else done();
    }, []);

    // Open from anywhere on the site.
    useEffect(() => {
        const onOpen = (e: Event) => {
            const { items: list, index: i } = (e as CustomEvent<{ items: LightboxItem[]; index: number }>).detail;
            setItems(list);
            setIndex(i);
            view.current = { s: 1, x: 0, y: 0 };
            setScale(1);
            setOpen(true);
        };
        window.addEventListener(EVENT, onOpen);
        return () => window.removeEventListener(EVENT, onOpen);
    }, []);

    // Entrance animation and scroll lock.
    useEffect(() => {
        if (!open) return;
        document.documentElement.style.overflow = 'hidden';
        if (root.current) {
            gsap.set(imgWrap.current, { x: 0, y: 0, scale: 1 });
            if (!prefersReducedMotion()) {
                gsap.fromTo(root.current, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power2.out' });
                gsap.fromTo(imgWrap.current, { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'expo.out' });
                gsap.fromTo(
                    '.lb-chrome',
                    { y: (i) => (i === 0 ? -20 : 20), opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.5, delay: 0.1, ease: 'power3.out' },
                );
            }
        }
        return () => {
            document.documentElement.style.overflow = '';
        };
    }, [open]);

    // Keyboard controls.
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') close();
            else if (e.key === 'ArrowRight') go(dir === 'rtl' ? -1 : 1);
            else if (e.key === 'ArrowLeft') go(dir === 'rtl' ? 1 : -1);
            else if (e.key === '+' || e.key === '=') zoomTo(view.current.s * 1.5);
            else if (e.key === '-') zoomTo(view.current.s / 1.5);
            else if (e.key === '0') reset();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, close, go, zoomTo, reset, dir]);

    // Keep the active thumbnail in view, and preload the neighbours.
    useEffect(() => {
        if (!open) return;
        thumbs.current?.querySelector<HTMLElement>(`[data-i="${index}"]`)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
        [index - 1, index + 1].forEach((i) => {
            const it = items[(i + items.length) % items.length];
            if (it) new Image().src = it.src;
        });
    }, [open, index, items]);

    // Wheel / trackpad zoom (needs a non-passive listener).
    useEffect(() => {
        const el = stage.current;
        if (!open || !el) return;
        const onWheel = (e: WheelEvent) => {
            e.preventDefault();
            const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0025));
            zoomTo(view.current.s * factor, e.clientX, e.clientY, false);
        };
        el.addEventListener('wheel', onWheel, { passive: false });
        return () => el.removeEventListener('wheel', onWheel);
    }, [open, zoomTo]);

    const onPointerDown = (e: React.PointerEvent) => {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const pts = [...pointers.current.values()];
        const dist = pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0;
        gesture.current = { startX: e.clientX, startY: e.clientY, x: view.current.x, y: view.current.y, dist, s: view.current.s, moved: false };
    };

    const onPointerMove = (e: React.PointerEvent) => {
        if (!pointers.current.has(e.pointerId) || !gesture.current) return;
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const g = gesture.current;
        const pts = [...pointers.current.values()];
        if (pts.length > 1 && g.dist > 0) {
            // Pinch to zoom around the midpoint of the two fingers.
            const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
            g.moved = true;
            zoomTo((g.s * d) / g.dist, (pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2, false);
            return;
        }
        const dx = e.clientX - g.startX;
        const dy = e.clientY - g.startY;
        if (Math.abs(dx) + Math.abs(dy) > 6) g.moved = true;
        const v = view.current;
        if (v.s > 1) {
            v.x = g.x + dx;
            v.y = g.y + dy;
            clamp();
            apply(false);
        } else if (imgWrap.current) {
            // Not zoomed: follow the finger for swipe (sideways) or pull-down to close.
            const down = Math.abs(dy) > Math.abs(dx) && dy > 0;
            gsap.set(imgWrap.current, { x: down ? 0 : dx, y: down ? dy : 0, opacity: down ? Math.max(0.4, 1 - dy / 400) : 1 });
        }
    };

    const onPointerUp = (e: React.PointerEvent) => {
        const g = gesture.current;
        const count = pointers.current.size;
        pointers.current.delete(e.pointerId);
        if (!g) return;
        if (count > 1) {
            // One finger lifted after a pinch: restart the pan from here.
            const rest = [...pointers.current.values()][0];
            if (rest)
                gesture.current = { startX: rest.x, startY: rest.y, x: view.current.x, y: view.current.y, dist: 0, s: view.current.s, moved: true };
            return;
        }
        gesture.current = null;
        const dx = e.clientX - g.startX;
        const dy = e.clientY - g.startY;
        if (view.current.s === 1 && g.moved) {
            if (dy > 120 && Math.abs(dy) > Math.abs(dx)) return close();
            if (Math.abs(dx) > 60) return go((dx < 0 ? 1 : -1) * (dir === 'rtl' ? -1 : 1));
            if (imgWrap.current) gsap.to(imgWrap.current, { x: 0, y: 0, opacity: 1, duration: 0.3, ease: 'power3.out' });
            return;
        }
        if (!g.moved) {
            // Double tap / double click toggles zoom at that point.
            const now = Date.now();
            if (now - lastTap.current < 300) {
                lastTap.current = 0;
                if (view.current.s > 1) reset();
                else zoomTo(2.5, e.clientX, e.clientY);
            } else {
                lastTap.current = now;
                // A single tap on the dark backdrop closes the viewer.
                const r = imgWrap.current?.querySelector('img')?.getBoundingClientRect();
                const outside = !r || e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
                if (outside && view.current.s === 1) window.setTimeout(() => lastTap.current && close(), 300);
            }
        }
    };

    const fullscreen = () => {
        if (document.fullscreenElement) document.exitFullscreen?.();
        else root.current?.requestFullscreen?.().catch(() => {});
    };

    if (!open || !items.length) return null;
    const item = items[index];
    const Prev = dir === 'rtl' ? ChevronRight : ChevronLeft;
    const Next = dir === 'rtl' ? ChevronLeft : ChevronRight;
    const btn = 'grid size-10 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-30';

    return (
        <div
            ref={root}
            className="fixed inset-0 z-[90] flex flex-col bg-[#04142b]/95 text-white backdrop-blur-xl"
            role="dialog"
            aria-modal="true"
            data-lenis-prevent
        >
            <div className="lb-chrome flex items-center justify-between gap-2 px-3 pt-3 sm:px-5 sm:pt-4">
                <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold tabular-nums" dir="ltr">
                    {index + 1} / {items.length}
                </span>
                <div className="flex items-center gap-1.5 sm:gap-2">
                    <button
                        className={btn}
                        onClick={() => zoomTo(view.current.s / 1.5)}
                        disabled={scale <= MIN}
                        aria-label={u('lbZoomOut')}
                        title={u('lbZoomOut')}
                    >
                        <Minus className="size-4" />
                    </button>
                    <span className="hidden w-12 text-center text-xs font-semibold tabular-nums sm:block" dir="ltr">
                        {Math.round(scale * 100)}%
                    </span>
                    <button
                        className={btn}
                        onClick={() => zoomTo(view.current.s * 1.5)}
                        disabled={scale >= MAX}
                        aria-label={u('lbZoomIn')}
                        title={u('lbZoomIn')}
                    >
                        <Plus className="size-4" />
                    </button>
                    <button className={btn} onClick={reset} disabled={scale === 1} aria-label={u('lbReset')} title={u('lbReset')}>
                        <RotateCcw className="size-4" />
                    </button>
                    <a className={cn(btn, 'hidden sm:grid')} href={item.src} download aria-label={u('lbDownload')} title={u('lbDownload')}>
                        <Download className="size-4" />
                    </a>
                    <button className={cn(btn, 'hidden sm:grid')} onClick={fullscreen} aria-label={u('lbFullscreen')} title={u('lbFullscreen')}>
                        <Expand className="size-4" />
                    </button>
                    <button
                        className={cn(btn, 'text-ink ms-1 bg-white hover:bg-white/90')}
                        onClick={close}
                        aria-label={u('close')}
                        title={u('close')}
                    >
                        <X className="size-5" />
                    </button>
                </div>
            </div>

            <div
                ref={stage}
                className={cn(
                    'relative min-h-0 flex-1 touch-none overflow-hidden select-none',
                    scale > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in',
                )}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
            >
                <div ref={imgWrap} className="pointer-events-none absolute inset-0">
                    <img
                        key={item.src}
                        src={item.src}
                        alt={item.alt ?? ''}
                        draggable={false}
                        className="absolute inset-0 m-auto h-auto max-h-[calc(100%-1.5rem)] w-auto max-w-[calc(100%-1.5rem)] rounded-xl shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)] sm:max-h-[calc(100%-5rem)] sm:max-w-[calc(100%-7rem)]"
                    />
                </div>
                {items.length > 1 && (
                    <>
                        <button
                            className={cn(btn, 'absolute start-3 top-1/2 hidden size-12 -translate-y-1/2 sm:grid')}
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={() => go(-1)}
                            aria-label={u('lbPrev')}
                        >
                            <Prev className="size-5" />
                        </button>
                        <button
                            className={cn(btn, 'absolute end-3 top-1/2 hidden size-12 -translate-y-1/2 sm:grid')}
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={() => go(1)}
                            aria-label={u('lbNext')}
                        >
                            <Next className="size-5" />
                        </button>
                    </>
                )}
                {hint && scale === 1 && (
                    <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/40 px-3 py-1.5 text-[0.7rem] whitespace-nowrap text-white/75">
                        {u('lbHint')}
                    </span>
                )}
            </div>

            <div className="lb-chrome px-3 pt-2 pb-4 sm:px-5 sm:pb-5">
                {item.alt && <p className="mx-auto mb-3 max-w-2xl text-center text-sm text-white/75">{item.alt}</p>}
                {items.length > 1 && (
                    <div ref={thumbs} className="no-scrollbar mx-auto flex w-fit max-w-full gap-2 overflow-x-auto px-1 py-1">
                        {items.map((it, i) => (
                            <button
                                key={it.src}
                                data-i={i}
                                onClick={() => go(i - index)}
                                className={cn(
                                    'size-14 shrink-0 overflow-hidden rounded-lg ring-2 transition sm:size-16',
                                    i === index ? 'ring-sky opacity-100' : 'opacity-45 ring-transparent hover:opacity-80',
                                )}
                                aria-label={it.alt || `${i + 1}`}
                            >
                                <img src={it.src} alt="" className="size-full object-cover" loading="lazy" />
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
