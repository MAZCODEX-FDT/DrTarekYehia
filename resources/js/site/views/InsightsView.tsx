import { ArrowUpRight } from 'lucide-react';
import { useRef } from 'react';
import { Container, Img, SiteLink, useReveal } from '../components/primitives';
import { useSite } from '../context';
import PageHero from '../sections/PageHero';

export function formatDate(d: string | null | undefined, locale: string) {
    if (!d) return '';
    return new Date(d).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function InsightsView() {
    const { bundle, t, locale } = useSite();
    const hero = bundle.pages.insights?.sections?.find((s) => s.type === 'page_hero')?.data ?? {};
    const ref = useRef<HTMLDivElement>(null);
    useReveal(ref);
    const [first, ...rest] = bundle.posts;
    return (
        <div ref={ref}>
            <PageHero data={hero} />
            <section className="bg-[#f6f8fa] pb-28">
                <Container>
                    {first && (
                        <SiteLink
                            to={`/insights/${first.slug}`}
                            data-reveal
                            className="group grid overflow-hidden rounded-[1.75rem] bg-white lg:grid-cols-2 lg:rounded-[2.5rem]"
                        >
                            <div className="relative min-h-[320px] overflow-hidden">
                                <Img
                                    src={first.cover}
                                    alt=""
                                    className="absolute inset-0 size-full object-cover object-top transition-transform duration-[1.2s] group-hover:scale-105"
                                />
                            </div>
                            <div className="flex flex-col justify-center p-8 sm:p-14">
                                <p className="text-brand text-sm font-semibold">{formatDate(first.published_at, locale)}</p>
                                <h2 className="font-display text-ink t-h3 mt-4 leading-tight">{t(first.title)}</h2>
                                <p className="text-ink/60 t-lead mt-4">{t(first.excerpt)}</p>
                                <ArrowUpRight className="text-ink mt-8 size-6 transition-transform duration-500 group-hover:rotate-45 rtl:-scale-x-100" />
                            </div>
                        </SiteLink>
                    )}
                    <div className="mt-6 grid gap-6 md:grid-cols-2">
                        {rest.map((p) => (
                            <SiteLink
                                key={p.slug}
                                to={`/insights/${p.slug}`}
                                data-reveal
                                className="group overflow-hidden rounded-[1.75rem] bg-white lg:rounded-[2.5rem]"
                            >
                                <div className="aspect-[16/9] overflow-hidden">
                                    <Img
                                        src={p.cover}
                                        alt=""
                                        className="size-full object-cover object-top transition-transform duration-[1.2s] group-hover:scale-105"
                                    />
                                </div>
                                <div className="p-8">
                                    <p className="text-brand text-sm font-semibold">{formatDate(p.published_at, locale)}</p>
                                    <h3 className="font-display text-ink mt-3 text-xl leading-tight sm:text-2xl">{t(p.title)}</h3>
                                    <p className="text-ink/60 mt-3 line-clamp-2">{t(p.excerpt)}</p>
                                </div>
                            </SiteLink>
                        ))}
                    </div>
                </Container>
            </section>
        </div>
    );
}
