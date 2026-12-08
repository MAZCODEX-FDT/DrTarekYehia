import { ArrowLeft, Check } from 'lucide-react';
import { useRef } from 'react';
import { gsap, prefersReducedMotion, SplitText, useGSAP } from '../components/gsap';
import { Container, Eyebrow, Img, Rich, SiteLink, useReveal } from '../components/primitives';
import { useSite } from '../context';
import { areas } from '../i18n';
import Cta from '../sections/Cta';
import type { Service } from '../types';

const areaImage: Record<string, string> = {
    ear: '/images/surgery/microscope.jpg',
    nose: '/images/surgery/operating-room.jpg',
    throat: '/images/surgery/microscope-2.jpg',
    'head-neck': '/images/doctor/scrubs.jpg',
    'skull-base': '/images/surgery/feature.jpg',
    facial: '/images/doctor/imaging-review.jpg',
};

export default function ConditionView({ service }: { service: Service }) {
    const { t, tl, u, locale, bundle } = useSite();
    const ref = useRef<HTMLDivElement>(null);
    useReveal(ref, [service.slug]);
    useGSAP(
        () => {
            if (prefersReducedMotion()) return;
            const split = SplitText.create('.cv-title', { type: 'words', mask: 'words' });
            gsap.from(split.words, { yPercent: 120, duration: 1.2, stagger: 0.06, ease: 'expo.out' });
            gsap.from('.cv-img', { clipPath: 'inset(100% 0 0 0)', duration: 1.4, ease: 'expo.inOut' });
            return () => split.revert();
        },
        { scope: ref, dependencies: [service.slug] },
    );
    const area = areas.find((a) => a.key === service.area);
    const related = bundle.services.filter((s) => s.area === service.area && s.slug !== service.slug).slice(0, 3);
    const symptoms = tl(service.symptoms);
    const treatments = tl(service.treatments);

    return (
        <div ref={ref}>
            <section className="relative overflow-hidden bg-[radial-gradient(120%_90%_at_85%_0%,#dff3f2_0%,#ebeff2_50%,#f6f8fa_100%)] pt-36 pb-20 lg:pt-44">
                <Container className="grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr]">
                    <div>
                        <SiteLink
                            to={`/conditions?area=${service.area}`}
                            className="text-ink/60 hover:text-ink inline-flex items-center gap-2 text-sm font-semibold"
                        >
                            <ArrowLeft className="size-4 rtl:-scale-x-100" /> {area?.[locale]}
                        </SiteLink>
                        <h1 className="cv-title font-display text-ink mt-6 text-[clamp(2.8rem,6.4vw,6rem)] leading-[1] rtl:leading-[1.25]">
                            <Rich text={t(service.title)} />
                        </h1>
                        <p className="text-ink/65 mt-6 max-w-2xl text-xl leading-relaxed">{t(service.summary)}</p>
                    </div>
                    <div className="relative mx-auto w-full max-w-md">
                        <div className="drop-br bg-grad-deep absolute -start-4 -bottom-4 size-full opacity-80" />
                        <div className="cv-img drop-br relative aspect-square overflow-hidden">
                            <Img src={service.image || areaImage[service.area]} alt="" className="size-full object-cover" />
                        </div>
                    </div>
                </Container>
            </section>

            <section className="bg-white py-24">
                <Container className="grid gap-6 md:grid-cols-2">
                    {[
                        { title: u('symptoms'), list: symptoms, dark: false },
                        { title: u('treatments'), list: treatments, dark: true },
                    ].map((block, i) =>
                        block.list.length ? (
                            <div
                                key={i}
                                data-reveal
                                className={`rounded-[2.5rem] p-8 sm:p-12 ${block.dark ? 'bg-ink text-white' : 'bg-mist text-ink'}`}
                            >
                                <Eyebrow light={block.dark}>{block.title}</Eyebrow>
                                <ul className="mt-8 space-y-4">
                                    {block.list.map((item, j) => (
                                        <li key={j} className="flex items-start gap-4 text-lg">
                                            <span className="drop bg-grad mt-1 grid size-7 shrink-0 place-items-center text-white">
                                                <Check className="size-3.5" />
                                            </span>
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ) : null,
                    )}
                </Container>
            </section>

            {related.length > 0 && (
                <section className="bg-white pb-24">
                    <Container>
                        <p className="eyebrow text-brand">{u('related')}</p>
                        <div className="mt-8 grid gap-5 md:grid-cols-3">
                            {related.map((s) => (
                                <SiteLink
                                    key={s.slug}
                                    to={`/conditions/${s.slug}`}
                                    data-reveal
                                    className="group bg-mist hover:bg-fog rounded-[2rem] p-7 transition"
                                >
                                    <h3 className="font-display text-ink text-2xl">{t(s.title)}</h3>
                                    <p className="text-ink/60 mt-2 line-clamp-2 text-sm">{t(s.summary)}</p>
                                </SiteLink>
                            ))}
                        </div>
                    </Container>
                </section>
            )}

            <Cta data={{ title: u('ctaCondition'), text: u('ctaConditionText'), button_label: u('bookVisit'), button_url: '/contact' }} />
        </div>
    );
}
