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
        <section ref={ref} className="relative overflow-hidden bg-[#f6f8fa] py-24 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:py-0">
            <Container>
                <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <Eyebrow>{t(data.eyebrow)}</Eyebrow>
                        <RevealHeading text={t(data.title)} className="text-ink mt-5 max-w-3xl text-[clamp(2.4rem,4.8vw,4.4rem)]" />
                    </div>
                    <div className="bg-fog hidden h-[3px] w-64 overflow-hidden rounded-full lg:block">
                        <div className="tl-progress bg-grad h-full origin-left scale-x-0 rtl:origin-right" />
                    </div>
                </div>
            </Container>
            <div className="mt-14 lg:mt-16">
                <div ref={track} className="flex flex-col gap-5 px-5 sm:px-8 lg:w-max lg:flex-row lg:gap-6 lg:ps-12 lg:pe-24">
                    {items.map((item, i) => (
                        <article
                            key={i}
                            className="group relative flex shrink-0 flex-col overflow-hidden rounded-[2rem] bg-white p-3 shadow-[0_30px_60px_-45px_rgba(6,24,46,0.5)] lg:w-[25rem]"
                        >
                            <div className="bg-mist relative aspect-[4/3] overflow-hidden rounded-[1.5rem]">
                                <Img
                                    src={item.image}
                                    alt=""
                                    className="size-full object-cover transition-transform duration-[1.2s] group-hover:scale-105"
                                />
                                <span className="font-display glass text-ink absolute start-4 top-4 rounded-full px-4 py-1 text-2xl">
                                    {item.year}
                                </span>
                            </div>
                            <div className="p-5">
                                <h3 className="text-ink text-xl font-bold">{t(item.title)}</h3>
                                <p className="text-ink/60 mt-2">{t(item.text)}</p>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
