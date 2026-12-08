import Magnet from '@/components/reactbits/Magnet';
import { cn } from '@/lib/utils';
import { ArrowUpRight } from 'lucide-react';
import { Children, Fragment, useRef, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { isExternal, useSite } from '../context';
import { gsap, prefersReducedMotion, ScrollTrigger, SplitText, useGSAP } from './gsap';

/** Internal links go through the site router; external ones are plain anchors. */
export function SiteLink({ to, children, className, ...rest }: { to: string; children: ReactNode } & AnchorHTMLAttributes<HTMLAnchorElement>) {
    const { href, navigate, mode } = useSite();
    const external = isExternal(to) && !to.startsWith('#');
    return (
        <a
            {...rest}
            href={href(to)}
            className={className}
            {...(/^https?:/.test(to) ? { target: '_blank', rel: 'noreferrer' } : {})}
            onClick={(e) => {
                rest.onClick?.(e);
                if (external || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || mode === 'static') return;
                e.preventDefault();
                navigate(to);
            }}
        >
            {children}
        </a>
    );
}

/** Renders "*word*" segments as gradient italic accents. */
export function Rich({ text }: { text: string }) {
    const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
    return (
        <>
            {parts.map((p, i) =>
                p.startsWith('*') && p.endsWith('*') ? (
                    <em key={i} className="accent">
                        {p.slice(1, -1)}
                    </em>
                ) : (
                    <Fragment key={i}>{p}</Fragment>
                ),
            )}
        </>
    );
}

export function Eyebrow({ children, className, light }: { children: ReactNode; className?: string; light?: boolean }) {
    if (!children) return null;
    return <p className={cn('eyebrow', light ? 'text-sky' : 'text-brand', className)}>{children}</p>;
}

type ButtonProps = {
    to: string;
    children: ReactNode;
    variant?: 'primary' | 'dark' | 'light' | 'ghost' | 'outline-light';
    className?: string;
    icon?: ReactNode;
    magnetic?: boolean;
};

export function Button({ to, children, variant = 'primary', className, icon, magnetic = true }: ButtonProps) {
    const styles = {
        primary: 'bg-grad-deep text-white shadow-[0_18px_40px_-18px_rgba(0, 76, 151,0.9)]',
        dark: 'bg-ink text-white',
        light: 'bg-white text-ink shadow-[0_10px_30px_-15px_rgba(7, 30, 61,0.35)]',
        ghost: 'bg-white/0 text-ink ring-1 ring-ink/15 hover:bg-white',
        'outline-light': 'text-white ring-1 ring-white/30 hover:bg-white/10',
    }[variant];
    const inner = (
        <SiteLink
            to={to}
            className={cn(
                'group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full py-1.5 ps-5 pe-1.5 text-sm font-semibold transition-colors duration-300',
                styles,
                className,
            )}
        >
            <span className="relative z-10">{children}</span>
            <span
                className={cn(
                    'relative z-10 grid size-8 place-items-center rounded-full transition-transform duration-500 group-hover:rotate-45 rtl:-scale-x-100 rtl:group-hover:-rotate-45',
                    variant === 'primary' || variant === 'dark' || variant === 'outline-light' ? 'bg-white/15' : 'bg-ink text-white',
                )}
            >
                {icon ?? <ArrowUpRight className="size-3.5" />}
            </span>
        </SiteLink>
    );
    if (!magnetic) return inner;
    return (
        <Magnet padding={40} magnetStrength={4} wrapperClassName="inline-block">
            {inner}
        </Magnet>
    );
}

/** Section title that reveals word-by-word on scroll (word split keeps Arabic letters joined). */
export function RevealHeading({ text, as: Tag = 'h2', className }: { text: string; as?: 'h1' | 'h2' | 'h3'; className?: string }) {
    const ref = useRef<HTMLHeadingElement>(null);
    useGSAP(
        () => {
            if (!ref.current || prefersReducedMotion()) return;
            const split = SplitText.create(ref.current, { type: 'words', mask: 'words' });
            gsap.from(split.words, {
                yPercent: 110,
                opacity: 0,
                duration: 1.1,
                ease: 'expo.out',
                stagger: 0.06,
                scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true },
            });
            return () => split.revert();
        },
        { scope: ref, dependencies: [text] },
    );
    return (
        <Tag ref={ref} className={cn('font-display text-balance', className, '')}>
            <Rich text={text} />
        </Tag>
    );
}

/** Fades/slides in every [data-reveal] child of the scope when it enters the viewport. */
export function useReveal(scope: React.RefObject<HTMLElement | null>, deps: unknown[] = []) {
    useGSAP(
        () => {
            if (!scope.current || prefersReducedMotion()) return;
            const items = gsap.utils.toArray<HTMLElement>('[data-reveal]', scope.current);
            items.forEach((el) => {
                gsap.from(el, {
                    y: Number(el.dataset.revealY ?? 40),
                    opacity: 0,
                    duration: 1.1,
                    ease: 'power3.out',
                    delay: Number(el.dataset.revealDelay ?? 0),
                    scrollTrigger: { trigger: el, start: 'top 88%', once: true },
                });
            });
        },
        { scope, dependencies: deps },
    );
}

export function Img({ src, alt = '', className }: { src?: string | null; alt?: string; className?: string }) {
    const { asset } = useSite();
    if (!src) return null;
    return <img src={asset(src)} alt={alt} loading="lazy" decoding="async" className={className} />;
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
    return <div className={cn('mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-12', className)}>{children}</div>;
}

/**
 * Mobile-first rail: a swipeable, snapping row with a progress bar on phones,
 * which turns into a normal grid from `md` up (pass the grid columns in `grid`).
 */
export function Rail({
    children,
    grid = 'md:grid-cols-2 lg:grid-cols-3',
    className,
    item,
}: {
    children: ReactNode;
    grid?: string;
    className?: string;
    item?: string;
}) {
    const bar = useRef<HTMLDivElement>(null);
    return (
        <div className={className}>
            <div
                onScroll={(e) => {
                    const el = e.currentTarget;
                    const max = el.scrollWidth - el.clientWidth;
                    const p = max > 0 ? Math.abs(el.scrollLeft) / max : 0;
                    if (bar.current) bar.current.style.transform = `scaleX(${0.18 + p * 0.82})`;
                }}
                className={cn(
                    'no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-5 pb-1 sm:-mx-8 sm:gap-4 sm:px-8',
                    'md:mx-0 md:grid md:snap-none md:gap-5 md:overflow-visible md:px-0',
                    grid,
                )}
            >
                {Children.map(children, (child) =>
                    child ? <div className={cn('w-[82%] shrink-0 snap-start sm:w-[58%] md:w-auto', item)}>{child}</div> : null,
                )}
            </div>
            <div className="bg-ink/10 mx-auto mt-5 h-[3px] w-20 overflow-hidden rounded-full md:hidden">
                <div
                    ref={bar}
                    className="bg-grad h-full origin-left transition-transform duration-200 rtl:origin-right"
                    style={{ transform: 'scaleX(0.18)' }}
                />
            </div>
        </div>
    );
}

export { ScrollTrigger };
