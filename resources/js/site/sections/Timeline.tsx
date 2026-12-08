import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../components/gsap';
import { Container, Eyebrow, Img, RevealHeading } from '../components/primitives';
import { useSite } from '../context';

/** Horizontal, scroll-pinned credentials track on desktop; stacked on mobile. */
export default function Timeline({ data }: { data: Record<string, any> }) {
    const { t, dir } = useSite();
    const ref = useRef<HTMLElement>(null);
    const track = useRef<HTMLDivElement>(null);
    const items: any[] = data.items ?? [];

    useGSAP(
        () => {
            if (prefersReducedMotion()) return;
            const mm = gsap.matchMedia();
            mm.add('(min-width: 1024px)', () => {
                const el = track.current!;
                const distance = () => el.scrollWidth - window.innerWidth + 96;
                gsap.to(el, {
                    x: () => (dir === 'rtl' ? distance() : -distance()),
                    ease: 'none',
                    scrollTrigger: {
                        trigger: ref.current,
                        start: 'top top',
                        end: () => `+=${distance()}`,
                        pin: true,
                        scrub: 0.6,
                        invalidateOnRefresh: true,
                    },
                });
                gsap.to('.tl-progress', {
                    scaleX: 1,
                    ease: 'none',
                    scrollTrigger: { trigger: ref.current, start: 'top top', end: () => `+=${distance()}`, scrub: true },
                });
            });
            return () => mm.revert();
        },
        { scope: ref, dependencies: [dir] },
    );

    return (
        <section ref={ref} className="bg-skyish relative overflow-hidden py-16 sm:py-24 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:py-0">
            <Container>
                <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <Eyebrow>{t(data.eyebrow)}</Eyebrow>
                        <RevealHeading text={t(data.title)} className="text-ink t-h2 mt-4 max-w-3xl" />
                    </div>
                    <div className="bg-fog hidden h-[3px] w-64 overflow-hidden rounded-full lg:block">
                        <div className="tl-progress bg-grad h-full origin-left scale-x-0 rtl:origin-right" />
                    </div>
                </div>
            </Container>
            <div className="mt-8 lg:mt-14">
                <div
                    ref={track}
                    className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 sm:px-8 lg:w-max lg:snap-none lg:gap-6 lg:overflow-visible lg:ps-12 lg:pe-24"
                >
                    {items.map((item, i) => (
                        <article
                            key={i}
                            className="group shadow-[0_30px_60px_-45px_rgba(7, 30, 61,0.5)] relative flex w-[78%] shrink-0 snap-start flex-col overflow-hidden rounded-[1.5rem] bg-white p-2.5 sm:w-[46%] lg:w-[22rem]"
                        >
                            <div className="bg-mist relative aspect-[4/3] overflow-hidden rounded-[1.5rem]">
                                <Img
                                    src={item.image}
                                    alt=""
                                    className="size-full object-cover transition-transform duration-[1.2s] group-hover:scale-105"
                                />
                                <span className="font-display glass text-ink absolute start-3 top-3 rounded-full px-3 py-0.5 text-base sm:text-lg">
                                    {item.year}
                                </span>
                            </div>
                            <div className="p-4">
                                <h3 className="text-ink text-base font-bold sm:text-lg">{t(item.title)}</h3>
                                <p className="text-ink/60 mt-1.5 text-sm">{t(item.text)}</p>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
