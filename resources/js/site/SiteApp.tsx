import { useEffect, useRef } from 'react';
import { FloatingActions, MobileDock, Preloader, ScrollProgress, SearchPalette } from './components/Extras';
import Footer from './components/Footer';
import { gsap, prefersReducedMotion } from './components/gsap';
import Header from './components/Header';
import Lightbox, { useImageZoom } from './components/Lightbox';
import SmoothScroll from './components/SmoothScroll';
import { useSite } from './context';
import ConditionsView from './views/ConditionsView';
import ConditionView from './views/ConditionView';
import ContactView from './views/ContactView';
import NewsView from './views/NewsView';
import NotFound from './views/NotFound';
import PageView from './views/PageView';
import PostsView, { newsPost, postSections } from './views/PostsView';
import PostView from './views/PostView';

/** Resolves the current path to a view and wraps it in the site chrome. */
export default function SiteApp() {
    const { route, bundle, locale, dir, t } = useSite();
    const parts = route.path.split('/').filter(Boolean);
    let view: React.ReactNode;
    let title = t(bundle.settings.site?.name);

    if (parts.length === 0) {
        view = bundle.pages.home ? <PageView page={bundle.pages.home} /> : <NotFound />;
        title = t(bundle.pages.home?.seo_title) || title;
    } else if (parts[0] === 'conditions' && parts.length === 1) {
        view = <ConditionsView />;
        title = t(bundle.pages.conditions?.seo_title) || title;
    } else if (parts[0] === 'conditions' && parts.length === 2) {
        const service = bundle.services.find((s) => s.slug === parts[1]);
        view = service ? <ConditionView service={service} /> : <NotFound />;
        if (service) title = `${t(service.title)} | ${title}`;
    } else if (parts[0] === 'news' && parts.length === 1) {
        view = <NewsView />;
        title = t(bundle.pages.news?.seo_title) || title;
    } else if (parts[0] === 'news' && parts.length === 2) {
        const item = bundle.news.find((n) => n.slug === parts[1]);
        const post = item && newsPost(item);
        view = post ? <PostView post={post} /> : <NotFound />;
        if (post) title = `${t(post.title)} | ${title}`;
    } else if (postSections[parts[0]] && parts.length === 1) {
        view = <PostsView section={parts[0]} />;
        title = t(bundle.pages[parts[0]]?.seo_title) || title;
    } else if (postSections[parts[0]] && parts.length === 2) {
        const post = bundle.posts.find((p) => p.slug === parts[1] && p.kind === postSections[parts[0]]);
        view = post ? <PostView post={post} /> : <NotFound />;
        if (post) title = `${t(post.title)} | ${title}`;
    } else if (parts[0] === 'contact' && parts.length === 1) {
        view = <ContactView />;
        title = t(bundle.pages.contact?.seo_title) || title;
    } else if (parts.length === 1 && bundle.pages[parts[0]]) {
        const page = bundle.pages[parts[0]];
        view = <PageView page={page} />;
        title = t(page.seo_title) || `${t(page.title)} | ${title}`;
    } else {
        view = <NotFound />;
    }

    useEffect(() => {
        document.title = title;
        document.documentElement.lang = locale;
        document.documentElement.dir = dir;
    }, [title, locale, dir]);

    const key = `${locale}${route.path}`;

    // Page transition: a brand-gradient curtain wipes away and the new page rises in.
    const first = useRef(true);
    const curtain = useRef<HTMLDivElement>(null);
    const mainRef = useRef<HTMLElement>(null);
    useEffect(() => {
        if (first.current) {
            first.current = false;
            return;
        }
        if (prefersReducedMotion() || !curtain.current) return;
        const tl = gsap
            .timeline()
            .set(curtain.current, { display: 'block', clipPath: 'inset(0% 0% 0% 0%)' })
            .to(curtain.current, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.75, ease: 'expo.inOut' })
            .from(mainRef.current, { y: 40, opacity: 0, duration: 0.8, ease: 'expo.out' }, 0.25)
            .set(curtain.current, { display: 'none' });
        return () => {
            tl.progress(1).kill();
        };
    }, [key]);

    useImageZoom(mainRef, key);

    return (
        <div className="site min-h-screen" dir={dir} lang={locale}>
            <SmoothScroll routeKey={key}>
                <Preloader />
                <ScrollProgress />
                <Header />
                <main ref={mainRef} key={key}>
                    {view}
                </main>
                <Footer />
                <MobileDock />
                <FloatingActions />
                <SearchPalette />
                <Lightbox />
                <div ref={curtain} className="bg-grad-deep pointer-events-none fixed inset-0 z-[80] hidden" />
            </SmoothScroll>
        </div>
    );
}
