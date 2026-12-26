export type Locale = 'en' | 'ar';
export type L = { en?: string; ar?: string } | string | null | undefined;
export type LList = { en?: string[]; ar?: string[] } | null | undefined;

export type Area = 'ear' | 'nose' | 'throat' | 'head-neck' | 'skull-base' | 'facial';

export interface MenuItem {
    label: L;
    url: string;
    children?: MenuItem[];
}

export interface Section {
    type: string;
    data: Record<string, any>;
    hidden?: boolean;
}

export interface Page {
    slug: string;
    title: L;
    seo_title?: L;
    seo_description?: L;
    sections: Section[];
}

export interface Service {
    slug: string;
    area: Area;
    title: L;
    summary: L;
    symptoms?: LList;
    treatments?: LList;
    image?: string | null;
    featured?: boolean;
}

export interface Post {
    slug: string;
    kind: 'article' | 'blog' | 'news';
    title: L;
    excerpt?: L;
    body?: L;
    cover?: string | null;
    /** Articles only: journal, link to the original and full-text PDF. */
    source?: string | null;
    url?: string | null;
    file?: string | null;
    published_at?: string | null;
}

export interface NewsItem {
    id: number;
    /** Only items with a full text have a page of their own, at /news/{slug}. */
    slug?: string | null;
    body?: L | null;
    category: string;
    title: L;
    source?: string | null;
    excerpt?: L | null;
    image?: string | null;
    gallery?: { src?: string | null }[] | null;
    url?: string | null;
    file?: string | null;
    published_at?: string | null;
}

/** A research paper in a medical journal. Titles and authors stay as published, in English. */
export interface Publication {
    id: number;
    title: string;
    authors?: string | null;
    journal?: string | null;
    citation?: string | null;
    url?: string | null;
    year?: string | null;
}

export interface Bundle {
    settings: Record<string, any>;
    menus: Record<string, MenuItem[]>;
    pages: Record<string, Page>;
    services: Service[];
    posts: Post[];
    news: NewsItem[];
    publications: Publication[];
    faqs: { question: L; answer: L }[];
    testimonials: { author: L; quote: L; image?: string | null }[];
    cases: CaseItem[];
}

export interface CaseItem {
    category: string;
    title: L;
    caption?: L | null;
    before_image?: string | null;
    after_image?: string | null;
}
