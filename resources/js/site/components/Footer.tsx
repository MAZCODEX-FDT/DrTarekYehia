import { useLenis } from 'lenis/react';
import { ArrowUp, Facebook, Instagram, Linkedin, LogIn, MapPin, MessageCircle, Phone, Youtube } from 'lucide-react';
import { useRef } from 'react';
import { useSite } from '../context';
import type { MenuItem } from '../types';
import { gsap, prefersReducedMotion, useGSAP } from './gsap';
import { Container, Img, SiteLink } from './primitives';

const socialIcons: Record<string, typeof Facebook> = { facebook: Facebook, instagram: Instagram, youtube: Youtube, linkedin: Linkedin };

export default function Footer() {
    const { bundle, t, u, locale, mode } = useSite();
    const site = bundle.settings.site ?? {};
    const footer = bundle.settings.footer ?? {};
    const columns: MenuItem[] = bundle.menus.footer ?? [];
    const lenis = useLenis();
    const ref = useRef<HTMLElement>(null);

    useGSAP(
        () => {
            if (prefersReducedMotion()) return;
            gsap.from('.ft-big', {
                yPercent: 40,
                opacity: 0,
                ease: 'none',
                scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom bottom', scrub: true },
            });
            // Endless wordmark marquee
            const track = ref.current?.querySelector('.ft-track');
            if (track) gsap.to(track, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
        },
        { scope: ref },
    );

    const socials = Object.entries(site.socials ?? {}).filter(([, v]) => v);

    return (
        <footer ref={ref} className="grain bg-ink relative overflow-hidden pt-16 text-white lg:pt-24">
            <div className="drop bg-grad-deep pointer-events-none absolute end-[-10%] -top-40 size-[36rem] opacity-25 blur-[120px]" />
            <div className="drop-br bg-brand pointer-events-none absolute start-[-10%] bottom-[-20%] size-[30rem] opacity-30 blur-[120px]" />
            <Container className="relative">
                <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
                    <div>
                        <div className="flex items-center gap-3">
                            <Img src={site.logo} alt="" className="size-14 rounded-full bg-white p-0.5" />
                            <div>
                                <p className="text-lg font-bold">{t(site.name)}</p>
                                <p className="text-sm text-white/55">{t(site.tagline)}</p>
                            </div>
                        </div>
                        <p className="mt-6 max-w-sm leading-relaxed text-white/65">{t(footer.about)}</p>
                        {socials.length > 0 && (
                            <div className="mt-6 flex gap-2">
                                {socials.map(([key, url]) => {
                                    const Icon = socialIcons[key] ?? MessageCircle;
                                    return (
                                        <a
                                            key={key}
                                            href={url as string}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="hover:text-ink grid size-11 place-items-center rounded-full bg-white/8 ring-1 ring-white/10 transition hover:bg-white"
                                            aria-label={key}
                                        >
                                            <Icon className="size-4" />
                                        </a>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                    {columns.map((col, i) => (
                        <div key={i}>
                            <p className="eyebrow text-sky">{t(col.label)}</p>
                            <ul className="mt-5 space-y-3">
                                {(col.children ?? []).map((c, j) => (
                                    <li key={j}>
                                        <SiteLink to={c.url} className="text-white/70 transition hover:text-white">
                                            {t(c.label)}
                                        </SiteLink>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                    <div>
                        <p className="eyebrow text-sky">{u('visit')}</p>
                        <ul className="mt-5 space-y-4 text-white/75">
                            <li className="flex gap-3">
                                <MapPin className="text-sky mt-0.5 size-4 shrink-0" />
                                <span>{t(site.address)}</span>
                            </li>
                            {site.phone && (
                                <li className="flex gap-3">
                                    <Phone className="text-sky mt-0.5 size-4 shrink-0" />
                                    <a href={`tel:${site.phone}`} dir="ltr" className="hover:text-white">
                                        {site.phone}
                                    </a>
                                </li>
                            )}
                            {site.whatsapp && (
                                <li className="flex gap-3">
                                    <MessageCircle className="text-sky mt-0.5 size-4 shrink-0" />
                                    <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" className="hover:text-white">
                                        {u('whatsapp')}
                                    </a>
                                </li>
                            )}
                            {(site.hours ?? []).map((h: any, i: number) => (
                                <li key={i} className="flex justify-between gap-4 border-t border-white/10 pt-3 text-sm">
                                    <span>{t(h.days)}</span>
                                    <span className="text-white/55">{t(h.time)}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </Container>

            <div className="ft-big relative mt-12 overflow-hidden select-none lg:mt-20" dir="ltr" aria-hidden>
                <div className="ft-track flex w-max">
                    {[0, 1, 2, 3].map((k) => (
                        <p
                            key={k}
                            className="font-display text-grad flex items-center gap-[4vw] py-[0.1em] pe-[4vw] text-[16vw] leading-[1.3] whitespace-nowrap lg:text-[9vw] rtl:leading-[1.7]"
                        >
                            <span dir="auto">{t(footer.big_text)}</span>
                            <span className="drop bg-grad inline-block size-[0.35em]" />
                        </p>
                    ))}
                </div>
            </div>

            <Container className="relative">
                <div className="flex flex-col items-start justify-between gap-4 border-t border-white/10 py-8 text-xs text-white/45 sm:flex-row sm:items-center">
                    <p>{t(footer.copyright)}</p>
                    {mode === 'laravel' && (
                        <a
                            href={`/login?lang=${locale}`}
                            rel="nofollow"
                            className="inline-flex shrink-0 items-center gap-1.5 py-2 font-semibold text-white/70 hover:text-white"
                        >
                            <LogIn className="size-3.5 rtl:-scale-x-100" />
                            {u('staffLogin')}
                        </a>
                    )}
                    <p className="max-w-xl">{t(footer.disclaimer)}</p>
                    <button
                        onClick={() => lenis?.scrollTo(0)}
                        className="hover:text-ink grid size-11 shrink-0 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white"
                        aria-label="Top"
                    >
                        <ArrowUp className="size-4" />
                    </button>
                </div>
            </Container>
        </footer>
    );
}
