import { ArrowLeft, ArrowUpRight, FileText } from 'lucide-react';
import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../components/gsap';
import { Container, Img, SiteLink, useReveal } from '../components/primitives';
import { useSite } from '../context';
import Cta from '../sections/Cta';
import type { Post } from '../types';
import { formatDate, newsPost, postPath, sectionOf } from './PostsView';

const sourceButton = 'bg-mist text-ink hover:bg-fog inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition';

export default function PostView({ post }: { post: Post }) {
    const { t, u, locale, bundle, asset } = useSite();
    const section = sectionOf[post.kind];
    const ref = useRef<HTMLElement>(null);
    useReveal(ref, [post.slug]);
    useGSAP(
        () => {
            if (prefersReducedMotion()) return;
            gsap.to('.pv-progress', {
                scaleX: 1,
                ease: 'none',
                scrollTrigger: { trigger: '.pv-body', start: 'top 30%', end: 'bottom bottom', scrub: true },
            });
        },
        { scope: ref, dependencies: [post.slug] },
    );
    const paragraphs = t(post.body).split(/\n+/).filter(Boolean);
    const words = t(post.body).split(/\s+/).length;
    const news = bundle.news.map(newsPost).filter((p) => p !== null);
    const more = [...bundle.posts, ...news].filter((p) => p.kind === post.kind && p.slug !== post.slug).slice(0, 2);
    return (
        <article ref={ref}>
            <div className="pv-progress bg-grad fixed inset-x-0 top-0 z-[70] h-1 origin-left scale-x-0 rtl:origin-right" />
            <header className="bg-[radial-gradient(120%_90%_at_85%_0%,#cdebf7_0%,#e6f5fb_45%,#f3f9fc_100%)] pt-40 pb-16">
                <Container className="max-w-4xl">
                    <SiteLink to={`/${section}`} className="text-ink/60 hover:text-ink inline-flex items-center gap-2 text-sm font-semibold">
                        <ArrowLeft className="size-4 rtl:-scale-x-100" /> {t(bundle.pages[section]?.title)}
                    </SiteLink>
                    <h1 className="font-display text-ink t-h1 mt-6 leading-[1.05] rtl:leading-[1.35]">{t(post.title)}</h1>
                    <p className="text-ink/50 mt-6 text-sm font-semibold">
                        {post.source && <span className="text-brand">{post.source} · </span>}
                        {formatDate(post.published_at, locale)} · {Math.max(1, Math.round(words / 200))} {u('minRead')}
                    </p>
                </Container>
            </header>
            {post.cover && (
                <Container className="max-w-5xl">
                    <div className="bg-mist -mt-2 aspect-[16/9] overflow-hidden rounded-[1.75rem] lg:rounded-[2.5rem]">
                        <Img src={post.cover} alt="" className="size-full object-cover object-top" />
                    </div>
                </Container>
            )}
            <Container className="pv-body max-w-3xl py-20">
                <p className="font-display text-ink text-xl leading-snug sm:text-2xl">{t(post.excerpt)}</p>
                <div className="prose-site text-ink/75 t-lead mt-10">
                    {paragraphs.map((p, i) => (
                        <p key={i} data-reveal data-reveal-y="16">
                            {p}
                        </p>
                    ))}
                </div>
                {(post.url || post.file) && (
                    <div className="mt-10 flex flex-wrap gap-3">
                        {post.url && (
                            <a href={post.url} target="_blank" rel="noreferrer" className={sourceButton}>
                                <ArrowUpRight className="size-4 rtl:-scale-x-100" /> {u('readOriginal')}
                            </a>
                        )}
                        {post.file && (
                            <a href={asset(post.file)} target="_blank" rel="noreferrer" className={sourceButton}>
                                <FileText className="size-4" /> {u('openPdf')}
                            </a>
                        )}
                    </div>
                )}
            </Container>
            {more.length > 0 && (
                <Container className="pb-20">
                    <p className="eyebrow text-brand">{u('latest')}</p>
                    <div className="mt-6 grid gap-5 md:grid-cols-2">
                        {more.map((p) => (
                            <SiteLink key={p.slug} to={postPath(p)} className="bg-mist hover:bg-fog rounded-[2rem] p-8 transition">
                                <h3 className="font-display text-ink text-lg sm:text-xl">{t(p.title)}</h3>
                            </SiteLink>
                        ))}
                    </div>
                </Container>
            )}
            <Cta data={{ title: u('ctaCondition'), text: u('ctaConditionText'), button_label: u('bookVisit'), button_url: '/contact' }} />
        </article>
    );
}
