import { cn } from '@/lib/utils';
import { ArrowUpRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { gsap, useGSAP } from '../components/gsap';
import { Container, Eyebrow, RevealHeading, SiteLink, useReveal } from '../components/primitives';
import { useSite } from '../context';
import { areas } from '../i18n';
import type { Area } from '../types';

// Hotspot positions on the 400×520 profile drawing.
const spots: Record<Area, { x: number; y: number }> = {
    ear: { x: 168, y: 238 },
    nose: { x: 352, y: 262 },
    'skull-base': { x: 262, y: 196 },
    facial: { x: 300, y: 300 },
    throat: { x: 292, y: 418 },
    'head-neck': { x: 232, y: 452 },
};

/** Interactive head profile: pick an area, see the conditions treated there. */
export default function Anatomy({ data }: { data: Record<string, any> }) {
    const { t, locale, bundle, u } = useSite();
    const [active, setActive] = useState<Area>('ear');
    const ref = useRef<HTMLElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    useReveal(ref);

    const list = bundle.services.filter((s) => s.area === active);
    const areaInfo = areas.find((a) => a.key === active)!;

    useGSAP(
        () => {
            gsap.from('.an-item', { y: 18, opacity: 0, stagger: 0.06, duration: 0.6, ease: 'power3.out' });
        },
        { scope: listRef, dependencies: [active], revertOnUpdate: true },
    );

    return (
        <section ref={ref} className="sec bg-skyish relative overflow-hidden">
            <Container>
                <div className="max-w-2xl">
                    <Eyebrow>{t(data.eyebrow)}</Eyebrow>
                    <RevealHeading text={t(data.title)} className="text-ink t-h2 mt-4" />
                    <p data-reveal className="text-ink/60 t-lead mt-5">
                        {t(data.subtitle)}
                    </p>
                </div>

                <div className="mt-8 grid items-center gap-8 lg:mt-12 lg:grid-cols-[1fr_1fr] lg:gap-12">
                    <div data-reveal className="relative mx-auto w-full max-w-[230px] sm:max-w-[340px] lg:max-w-[480px]">
                        <div className="absolute inset-[6%] rounded-full bg-white/70" />
                        <svg viewBox="0 0 400 520" className="relative w-full rtl:-scale-x-100" role="img" aria-label={u('selectArea')}>
                            <defs>
                                <linearGradient id="headGrad" x1="0" y1="0" x2="1" y2="1">
                                    <stop offset="0%" stopColor="#0097a9" />
                                    <stop offset="55%" stopColor="#007fa3" />
                                    <stop offset="100%" stopColor="#004c97" />
                                </linearGradient>
                                <radialGradient id="spotGlow">
                                    <stop offset="0%" stopColor="#fff" stopOpacity="0.9" />
                                    <stop offset="100%" stopColor="#fff" stopOpacity="0" />
                                </radialGradient>
                            </defs>
                            <path
                                d="M118 520 C 120 470 104 430 92 398 C 66 352 52 300 58 246 C 66 158 130 86 214 78 C 294 70 350 120 356 192 C 358 214 352 226 360 240 L 384 282 C 388 290 384 297 375 299 L 364 301 C 367 312 365 322 357 326 C 363 334 361 345 352 349 C 356 362 351 378 334 382 C 314 387 294 383 284 392 C 274 402 276 450 288 520 Z"
                                fill="url(#headGrad)"
                            />
                            {/* stylised ear and jaw strokes, echoing the clinic logo */}
                            <path
                                d="M150 214 C 186 200 206 232 194 258 C 186 276 168 272 166 258"
                                fill="none"
                                stroke="#fff"
                                strokeOpacity="0.85"
                                strokeWidth="8"
                                strokeLinecap="round"
                            />
                            <path
                                d="M120 150 C 96 210 96 300 132 372"
                                fill="none"
                                stroke="#fff"
                                strokeOpacity="0.35"
                                strokeWidth="7"
                                strokeLinecap="round"
                            />
                            <path
                                d="M232 360 C 252 378 276 380 300 368"
                                fill="none"
                                stroke="#fff"
                                strokeOpacity="0.5"
                                strokeWidth="7"
                                strokeLinecap="round"
                            />
                            {areas.map((a) => {
                                const p = spots[a.key];
                                const on = a.key === active;
                                return (
                                    <g key={a.key} className="cursor-pointer" onClick={() => setActive(a.key)} onMouseEnter={() => setActive(a.key)}>
                                        <circle cx={p.x} cy={p.y} r={on ? 34 : 22} fill="url(#spotGlow)" className="transition-all duration-500" />
                                        <circle
                                            cx={p.x}
                                            cy={p.y}
                                            r={on ? 13 : 9}
                                            fill={on ? '#fff' : '#ffffffcc'}
                                            stroke={on ? '#003a75' : 'none'}
                                            strokeWidth="4"
                                            className="transition-all duration-300"
                                        />
                                        {on && (
                                            <circle cx={p.x} cy={p.y} r="13" fill="none" stroke="#fff" strokeWidth="2">
                                                <animate attributeName="r" from="13" to="40" dur="1.6s" repeatCount="indefinite" />
                                                <animate attributeName="opacity" from="0.9" to="0" dur="1.6s" repeatCount="indefinite" />
                                            </circle>
                                        )}
                                    </g>
                                );
                            })}
                        </svg>
                    </div>

                    <div>
                        <div className="flex flex-wrap gap-2" role="tablist">
                            {areas.map((a) => (
                                <button
                                    key={a.key}
                                    role="tab"
                                    aria-selected={a.key === active}
                                    onClick={() => setActive(a.key)}
                                    className={cn(
                                        'rounded-full px-3.5 py-2 text-[0.8rem] font-semibold transition-all',
                                        a.key === active ? 'bg-ink text-white shadow-lg' : 'bg-mist text-ink/70 hover:bg-fog',
                                    )}
                                >
                                    {a[locale]}
                                </button>
                            ))}
                        </div>

                        <div ref={listRef} className="mt-8">
                            <p className="an-item font-display text-ink text-xl sm:text-2xl">
                                {areaInfo[locale]}{' '}
                                <span className="text-grad text-base sm:text-lg">
                                    · {list.length} {u('conditionsIn')}
                                </span>
                            </p>
                            <ul className="divide-ink/8 border-ink/8 mt-6 divide-y border-y">
                                {list.map((s) => (
                                    <li key={s.slug} className="an-item">
                                        <SiteLink
                                            to={`/conditions/${s.slug}`}
                                            className="group flex items-center justify-between gap-4 py-3.5 sm:py-4"
                                        >
                                            <span>
                                                <span className="text-ink group-hover:text-brand block text-[0.95rem] font-bold transition-colors sm:text-base">
                                                    {t(s.title)}
                                                </span>
                                                <span className="text-ink/55 mt-1 line-clamp-1 block text-sm">{t(s.summary)}</span>
                                            </span>
                                            <span className="bg-mist group-hover:bg-ink grid size-9 shrink-0 place-items-center rounded-full transition-all duration-500 group-hover:rotate-45 group-hover:text-white rtl:-scale-x-100">
                                                <ArrowUpRight className="size-4" />
                                            </span>
                                        </SiteLink>
                                    </li>
                                ))}
                            </ul>
                            <SiteLink
                                to={`/conditions?area=${active}`}
                                className="an-item text-brand mt-6 inline-flex items-center gap-2 text-sm font-bold"
                            >
                                {u('allConditions')} <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                            </SiteLink>
                        </div>
                    </div>
                </div>
            </Container>
        </section>
    );
}
