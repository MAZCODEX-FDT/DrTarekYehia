import { ArrowUpRight } from 'lucide-react';
import { useRef } from 'react';
import { Container, Img, SiteLink, useReveal } from '../components/primitives';
import { useSite } from '../context';
import PageHero from '../sections/PageHero';
import Research from '../sections/Research';
import type { NewsItem, Post } from '../types';

export function formatDate(d: string | null | undefined, locale: string) {
    if (!d) return '';
    return new Date(d).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Public path => kind of post listed there. */
export const postSections: Record<string, Post['kind']> = { articles: 'article', blog: 'blog' };

/** Section each kind of post belongs to, in the address and in the menu. */
export const sectionOf: Record<Post['kind'], string> = { article: 'articles', blog: 'blog', news: 'news' };

export const postPath = (post: Post) => `/${sectionOf[post.kind]}/${post.slug}`;

/** A news item with a full text opens like an article. The rest only show on the News page. */
export function newsPost(item: NewsItem): Post | null {
    if (!item.slug) return null;
    return { ...item, slug: item.slug, kind: 'news', cover: item.image };
}

/** Articles (medical and academic) or Blog (for patients), depending on `section`. */
export default function PostsView({ section }: { section: string }) {
    const { bundle, t, u, locale } = useSite();
    const hero = bundle.pages[section]?.sections?.find((s) => s.type === 'page_hero')?.data ?? {};
    const ref = useRef<HTMLDivElement>(null);
    useReveal(ref, [section]);
    const [first, ...rest] = bundle.posts.filter((p) => p.kind === postSections[section]);
    // The research papers fill the Articles page on their own when there are no articles.
    const hasPapers = section === 'articles' && bundle.publications.length > 0;
    return (
        <div ref={ref}>
            <PageHero key={section} data={hero} />
            {(first || !hasPapers) && (
                <section className="bg-skyish pt-10 pb-28 lg:pt-16">
                    <Container>
                        {!first && <p className="text-ink/60 t-lead py-10 text-center">{u('comingSoon')}</p>}
                        {first && (
                            <SiteLink
                                to={postPath(first)}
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
                                    <p className="text-brand text-sm font-semibold">
                                        {[first.source, formatDate(first.published_at, locale)].filter(Boolean).join(' · ')}
                                    </p>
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
                                    to={postPath(p)}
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
                                        <p className="text-brand text-sm font-semibold">
                                            {[p.source, formatDate(p.published_at, locale)].filter(Boolean).join(' · ')}
                                        </p>
                                        <h3 className="font-display text-ink mt-3 text-xl leading-tight sm:text-2xl">{t(p.title)}</h3>
                                        <p className="text-ink/60 mt-3 line-clamp-2">{t(p.excerpt)}</p>
                                    </div>
                                </SiteLink>
                            ))}
                        </div>
                    </Container>
                </section>
            )}
            {section === 'articles' && <Research />}
        </div>
    );
}
