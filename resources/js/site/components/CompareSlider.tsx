import { ChevronsLeftRight, Maximize2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { useSite } from '../context';
import { openLightbox } from './Lightbox';

/** Drag (or use arrow keys) to reveal the "after" photo over the "before" photo. */
export default function CompareSlider({ before, after, alt }: { before?: string | null; after?: string | null; alt: string }) {
    const { asset, u, dir } = useSite();
    const [pos, setPos] = useState(50);
    const box = useRef<HTMLDivElement>(null);
    const dragging = useRef(false);

    const move = (clientX: number) => {
        const r = box.current?.getBoundingClientRect();
        if (!r) return;
        let p = ((clientX - r.left) / r.width) * 100;
        if (dir === 'rtl') p = 100 - p;
        setPos(Math.min(100, Math.max(0, p)));
    };
    // In RTL the "before" side sits on the right, so mirror the clip.
    const clip = dir === 'rtl' ? `inset(0 0 0 ${100 - pos}%)` : `inset(0 ${100 - pos}% 0 0)`;

    return (
        <div
            ref={box}
            data-no-zoom
            className="bg-fog relative aspect-[4/5] cursor-ew-resize touch-pan-y overflow-hidden select-none"
            onPointerDown={(e) => {
                dragging.current = true;
                (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
                move(e.clientX);
            }}
            onPointerMove={(e) => dragging.current && move(e.clientX)}
            onPointerUp={() => (dragging.current = false)}
            onPointerCancel={() => (dragging.current = false)}
        >
            {after && (
                <img
                    src={asset(after)}
                    alt={`${alt} · ${u('after')}`}
                    className="absolute inset-0 size-full object-cover"
                    draggable={false}
                    loading="lazy"
                />
            )}
            {before && (
                <img
                    src={asset(before)}
                    alt={`${alt} · ${u('before')}`}
                    className="absolute inset-0 size-full object-cover"
                    style={{ clipPath: clip }}
                    draggable={false}
                    loading="lazy"
                />
            )}
            <span className="bg-ink/70 absolute start-3 top-3 rounded-full px-2.5 py-1 text-[0.65rem] font-bold tracking-wide text-white uppercase backdrop-blur rtl:tracking-normal">
                {u('before')}
            </span>
            <span className="bg-brand/85 absolute end-3 top-3 rounded-full px-2.5 py-1 text-[0.65rem] font-bold tracking-wide text-white uppercase backdrop-blur rtl:tracking-normal">
                {u('after')}
            </span>
            <div
                className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(0,0,0,0.35)] rtl:translate-x-1/2"
                style={{ insetInlineStart: `${pos}%` }}
            >
                <span className="text-ink absolute top-1/2 left-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white shadow-lg">
                    <ChevronsLeftRight className="size-4" />
                </span>
            </div>
            <input
                type="range"
                min={0}
                max={100}
                value={Math.round(pos)}
                onChange={(e) => setPos(Number(e.target.value))}
                aria-label={u('dragCompare')}
                className="absolute inset-0 size-full cursor-ew-resize opacity-0"
                style={{ pointerEvents: 'none' }}
            />
            <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() =>
                    openLightbox(
                        [
                            ...(before ? [{ src: asset(before), alt: `${alt} · ${u('before')}` }] : []),
                            ...(after ? [{ src: asset(after), alt: `${alt} · ${u('after')}` }] : []),
                        ],
                        0,
                    )
                }
                aria-label={u('lbView')}
                title={u('lbView')}
                className="text-ink absolute end-3 bottom-3 grid size-9 cursor-zoom-in place-items-center rounded-full bg-white/90 shadow-lg backdrop-blur transition hover:scale-105"
            >
                <Maximize2 className="size-4" />
            </button>
        </div>
    );
}
