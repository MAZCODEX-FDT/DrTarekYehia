import { ArrowLeft } from 'lucide-react';
import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../components/gsap';
import { Container, Img, SiteLink, useReveal } from '../components/primitives';
import { useSite } from '../context';
import Cta from '../sections/Cta';
import type { Post } from '../types';
import { formatDate } from './InsightsView';

export default function PostView({ post }: { post: Post }) {
    const { t, u, locale, bundle } = useSite();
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
    const more = bundle.posts.filter((p) => p.slug !== post.slug).slice(0, 2);
    return (
        <article ref={ref}>
            <div className="pv-progress bg-grad fixed inset-x-0 top-0 z-[70] h-1 origin-left scale-x-0 rtl:origin-right" />
            <header className="bg-[radial-gradient(120%_90%_at_85%_0%,#dff3f2_0%,#ebeff2_50%,#f6f8fa_100%)] pt-40 pb-16">
                <Container className="max-w-4xl">
                    <SiteLink to="/insights" className="text-ink/60 hover:text-ink inline-flex items-center gap-2 text-sm font-semibold">
                        <ArrowLeft className="size-4 rtl:-scale-x-100" /> {bundle.pages.insights ? t(bundle.pages.insights.title) : ''}
                    </SiteLink>
                    <h1 className="font-display text-ink mt-6 text-[clamp(2.4rem,5.4vw,4.8rem)] leading-[1.05] rtl:leading-[1.35]">
                        {t(post.title)}
                    </h1>
                    <p className="text-ink/50 mt-6 text-sm font-semibold">
                        {formatDate(post.published_at, locale)} · {Math.max(1, Math.round(words / 200))} {u('minRead')}
                    </p>
                </Container>
            </header>
            {post.cover && (
                <Container className="max-w-5xl">
                    <div className="drop bg-mist -mt-2 aspect-[16/9] overflow-hidden rounded-[2.5rem]">
                        <Img src={post.cover} alt="" className="size-full object-cover object-top" />
                    </div>
                </Container>
            )}
            <Container className="pv-body max-w-3xl py-20">
                <p className="font-display text-ink text-3xl leading-snug">{t(post.excerpt)}</p>
                <div className="prose-site text-ink/75 mt-10 text-lg">
                    {paragraphs.map((p, i) => (
                        <p key={i} data-reveal data-reveal-y="16">
                            {p}
                        </p>
                    ))}
                </div>
            </Container>
            {more.length > 0 && (
                <Container className="pb-20">
                    <p className="eyebrow text-brand">{u('latest')}</p>
                    <div className="mt-6 grid gap-5 md:grid-cols-2">
                        {more.map((p) => (
                            <SiteLink key={p.slug} to={`/insights/${p.slug}`} className="bg-mist hover:bg-fog rounded-[2rem] p-8 transition">
                                <h3 className="font-display text-ink text-2xl">{t(p.title)}</h3>
                            </SiteLink>
                        ))}
                    </div>
                </Container>
            )}
            <Cta data={{ title: u('ctaCondition'), text: u('ctaConditionText'), button_label: u('bookVisit'), button_url: '/contact' }} />
        </article>
    );
}
