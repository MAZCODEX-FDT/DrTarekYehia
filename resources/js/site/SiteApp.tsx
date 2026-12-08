import { useEffect } from 'react';
import Footer from './components/Footer';
import Header from './components/Header';
import SmoothScroll from './components/SmoothScroll';
import { useSite } from './context';
import ConditionsView from './views/ConditionsView';
import ConditionView from './views/ConditionView';
import ContactView from './views/ContactView';
import InsightsView from './views/InsightsView';
import NotFound from './views/NotFound';
import PageView from './views/PageView';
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
    } else if (parts[0] === 'insights' && parts.length === 1) {
        view = <InsightsView />;
        title = t(bundle.pages.insights?.seo_title) || title;
    } else if (parts[0] === 'insights' && parts.length === 2) {
        const post = bundle.posts.find((p) => p.slug === parts[1]);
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
    return (
        <div className="site min-h-screen" dir={dir} lang={locale}>
            <SmoothScroll routeKey={key}>
                <Header />
                <main key={key}>{view}</main>
                <Footer />
            </SmoothScroll>
        </div>
    );
}
