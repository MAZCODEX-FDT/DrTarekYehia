import { cn } from '@/lib/utils';
import { ArrowUpRight, FileText, Headphones, Images, Newspaper, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { openLightbox } from '../components/Lightbox';
import { Container, Img, SiteLink } from '../components/primitives';
import { useSite } from '../context';
import type { UIKey } from '../i18n';
import PageHero from '../sections/PageHero';
import type { NewsItem } from '../types';

const categories: Record<string, UIKey> = {
    interview: 'newsInterview',
    press: 'newsPress',
    podcast: 'newsPodcast',
    event: 'newsEvent',
    award: 'newsAward',
};

/** Video id from any usual YouTube address (watch, youtu.be, shorts, live, embed). */
export function youtubeId(url?: string | null) {
    return (
        url?.match(/^https?:\/\/(?:(?:www|m)\.)?(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#]*&)?v=|(?:shorts|live|embed)\/))([\w-]{11})/i)?.[1] ??
        null
    );
}

function monthYear(d: string | null | undefined, locale: string) {
    if (!d) return '';
    return new Date(d).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-GB', { month: 'long', year: 'numeric' });
}

/** The doctor's media coverage. Each item shows itself by what it holds: video, link, PDF or photos. */
export default function NewsView() {
    const { bundle, t, u, route } = useSite();
    const hero = bundle.pages.news?.sections?.find((s) => s.type === 'page_hero')?.data ?? {};
    const [category, setCategory] = useState('');
    const wanted = route.query.get('item');
    const used = Object.keys(categories).filter((c) => bundle.news.some((n) => n.category === c));
    const items = bundle.news.filter((n) => !category || n.category === category);

    // Opened from the site search: bring that item into view.
    useEffect(() => {
        if (!wanted) return;
        const id = window.setTimeout(() => document.getElementById(`news-${wanted}`)?.scrollIntoView({ block: 'center' }), 400);
        return () => window.clearTimeout(id);
    }, [wanted]);

    return (
        <div>
            <PageHero data={hero} />
            <section className="bg-skyish pt-10 pb-28 lg:pt-16">
                <Container>
                    {used.length > 1 && (
                        <div className="mb-8 flex flex-wrap gap-2">
                            {['', ...used].map((c) => (
                                <button
                                    key={c}
                                    onClick={() => setCategory(c)}
                                    aria-pressed={category === c}
                                    className={cn(
                                        'rounded-full px-5 py-2.5 text-sm font-semibold transition',
                                        category === c ? 'bg-grad-deep text-white' : 'text-ink/70 hover:text-ink bg-white',
                                    )}
                                >
                                    {u(c ? categories[c] : 'all')}
                                </button>
                            ))}
                        </div>
                    )}
                    {items.length === 0 && <p className="text-ink/60 t-lead py-10 text-center">{u('comingSoon')}</p>}
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {items.map((item) => (
                            <NewsCard key={item.id} item={item} label={t(item.title)} highlighted={wanted === String(item.id)} />
                        ))}
                    </div>
                </Container>
            </section>
        </div>
    );
}

const action = 'text-brand hover:text-ink inline-flex items-center gap-2 text-sm font-bold transition-colors';

function NewsCard({ item, label, highlighted }: { item: NewsItem; label: string; highlighted: boolean }) {
    const { t, u, locale, asset } = useSite();
    const [playing, setPlaying] = useState(false);
    const video = youtubeId(item.url);
    const cover = item.image || (video ? `https://i.ytimg.com/vi/${video}/hqdefault.jpg` : '');
    const photos = [item.image, ...(item.gallery ?? []).map((g) => g.src)].filter((src): src is string => !!src);
    const hasGallery = !!item.gallery?.some((g) => g.src);
    const Placeholder = item.file ? FileText : item.category === 'podcast' ? Headphones : hasGallery ? Images : Newspaper;
    const linkLabel: UIKey =
        item.category === 'podcast'
            ? 'listen'
            : item.category === 'interview'
              ? 'watchVideo'
              : item.category === 'press'
                ? 'readArticle'
                : 'openLink';

    return (
        <article
            id={`news-${item.id}`}
            className={cn('flex flex-col overflow-hidden rounded-[1.75rem] bg-white', highlighted && 'ring-brand ring-2')}
        >
            <div className="bg-mist relative aspect-[16/10] overflow-hidden">
                {playing && video ? (
                    <iframe
                        src={`https://www.youtube-nocookie.com/embed/${video}?autoplay=1&rel=0&hl=${locale}`}
                        title={label}
                        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                        allowFullScreen
                        referrerPolicy="strict-origin-when-cross-origin"
                        className="absolute inset-0 size-full"
                    />
                ) : (
                    <>
                        {cover ? (
                            <Img src={cover} alt={label} className={cn('size-full object-cover', !video && 'object-top')} />
                        ) : (
                            <div className="bg-grad-deep grid size-full place-items-center text-white">
                                <Placeholder className="size-12 opacity-80" />
                            </div>
                        )}
                        {video && (
                            <button
                                onClick={() => setPlaying(true)}
                                className="group absolute inset-0 grid place-items-center bg-black/20 transition hover:bg-black/30"
                                aria-label={`${u('watchVideo')}: ${label}`}
                            >
                                <span className="text-brand grid size-16 place-items-center rounded-full bg-white shadow-lg transition-transform group-hover:scale-110">
                                    <Play className="ms-0.5 size-6 fill-current" />
                                </span>
                            </button>
                        )}
                    </>
                )}
            </div>
            <div className="flex flex-1 flex-col p-6 sm:p-7">
                <p className="text-brand text-sm font-semibold">
                    {[item.source || (categories[item.category] && u(categories[item.category])), monthYear(item.published_at, locale)]
                        .filter(Boolean)
                        .join(' · ')}
                </p>
                <h2 className="font-display text-ink mt-3 text-lg leading-snug sm:text-xl" dir="auto">
                    {item.slug ? (
                        <SiteLink to={`/news/${item.slug}`} className="hover:text-brand transition-colors">
                            {label}
                        </SiteLink>
                    ) : (
                        label
                    )}
                </h2>
                {t(item.excerpt ?? undefined) && (
                    <p className="text-ink/60 mt-3 leading-relaxed" dir="auto">
                        {t(item.excerpt ?? undefined)}
                    </p>
                )}
                <div className="mt-auto flex flex-wrap gap-x-6 gap-y-3 pt-5">
                    {item.slug && (
                        <SiteLink to={`/news/${item.slug}`} className={action}>
                            <ArrowUpRight className="size-4 rtl:-scale-x-100" /> {u('readMore')}
                        </SiteLink>
                    )}
                    {video && !playing && (
                        <button onClick={() => setPlaying(true)} className={action}>
                            <Play className="size-4" /> {u('watchVideo')}
                        </button>
                    )}
                    {item.url && !video && (
                        <a href={item.url} target="_blank" rel="noreferrer" className={action}>
                            <ArrowUpRight className="size-4 rtl:-scale-x-100" /> {u(linkLabel)}
                        </a>
                    )}
                    {item.file && (
                        <a href={asset(item.file)} target="_blank" rel="noreferrer" className={action}>
                            <FileText className="size-4" /> {u('openPdf')}
                        </a>
                    )}
                    {photos.length > 0 && (hasGallery || (!item.url && !item.file && !item.slug)) && (
                        <button onClick={() => openLightbox(photos.map((src) => ({ src: asset(src), alt: label })))} className={action}>
                            <Images className="size-4" /> {hasGallery ? `${u('photos')} (${photos.length})` : u('lbView')}
                        </button>
                    )}
                </div>
            </div>
        </article>
    );
}
