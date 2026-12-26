/**
 * Field schemas that drive every editor in the CMS.
 * Section types must match resources/js/site/sections/index.tsx.
 */
export type Field =
    | {
          key: string;
          label: string;
          type: 'text' | 'textarea' | 'url' | 'number' | 'date' | 'image' | 'pdf' | 'toggle';
          help?: string;
          placeholder?: string;
      }
    | { key: string; label: string; type: 'i18n' | 'i18nTextarea' | 'i18nList'; help?: string }
    | { key: string; label: string; type: 'select'; options: { value: string; label: string }[]; help?: string }
    | { key: string; label: string; type: 'repeater'; fields: Field[]; itemLabel?: string; help?: string };

export const AREA_OPTIONS = [
    { value: 'ear', label: 'Ear' },
    { value: 'nose', label: 'Nose & Sinus' },
    { value: 'throat', label: 'Throat & Voice' },
    { value: 'head-neck', label: 'Head & Neck' },
    { value: 'skull-base', label: 'Skull Base' },
    { value: 'facial', label: 'Facial Plastics' },
];

const EMPHASIS = 'Wrap a word in *asterisks* to give it the gradient accent.';
const eyebrow: Field = { key: 'eyebrow', label: 'Eyebrow (small label)', type: 'i18n' };
const title: Field = { key: 'title', label: 'Title', type: 'i18n', help: EMPHASIS };

/** Appended to every section in the page builder. */
export const BACKGROUND_FIELD: Field = {
    key: 'bg',
    label: 'Background',
    type: 'select',
    options: [
        { value: '', label: 'Default for this section' },
        { value: 'aqua', label: 'Aqua tint' },
        { value: 'sky', label: 'Sky tint' },
        { value: 'mist', label: 'Light grey' },
        { value: 'white', label: 'White' },
    ],
};

export interface SectionSchema {
    label: string;
    description: string;
    fields: Field[];
    defaults: Record<string, any>;
}

export const sectionSchemas: Record<string, SectionSchema> = {
    hero: {
        label: 'Hero',
        description: 'Large opening section with portrait, badges and buttons.',
        fields: [
            eyebrow,
            title,
            { key: 'subtitle', label: 'Subtitle', type: 'i18nTextarea' },
            { key: 'primary_label', label: 'Main button label', type: 'i18n' },
            { key: 'primary_url', label: 'Main button link', type: 'url', placeholder: '/contact' },
            { key: 'secondary_label', label: 'WhatsApp button label', type: 'i18n' },
            { key: 'image', label: 'Portrait', type: 'image' },
            { key: 'cutout', label: 'Portrait has no background', type: 'toggle', help: 'Turn on only for a transparent PNG or WebP photo.' },
            {
                key: 'badges',
                label: 'Floating badges',
                type: 'repeater',
                itemLabel: 'label',
                fields: [{ key: 'label', label: 'Badge text', type: 'i18n' }],
            },
        ],
        defaults: { title: { en: 'New *headline*', ar: 'عنوان *جديد*' }, badges: [] },
    },
    page_hero: {
        label: 'Page header',
        description: 'Title area for inner pages, with an optional image.',
        fields: [
            eyebrow,
            title,
            { key: 'subtitle', label: 'Subtitle', type: 'i18nTextarea' },
            { key: 'image', label: 'Image (optional)', type: 'image' },
        ],
        defaults: { title: { en: 'Page *title*', ar: 'عنوان *الصفحة*' } },
    },
    marquee: {
        label: 'Scrolling marquee',
        description: 'Endless row of names, e.g. institutions and journals.',
        fields: [{ key: 'items', label: 'Items', type: 'repeater', itemLabel: 'label', fields: [{ key: 'label', label: 'Text', type: 'i18n' }] }],
        defaults: { items: [] },
    },
    manifesto: {
        label: 'Statement',
        description: 'A large quote that inks in word by word on scroll.',
        fields: [eyebrow, { key: 'text', label: 'Statement', type: 'i18nTextarea' }, { key: 'signature', label: 'Signature', type: 'i18n' }],
        defaults: {},
    },
    stats: {
        label: 'Counters',
        description: 'Big numbers that count up on scroll.',
        fields: [
            eyebrow,
            {
                key: 'items',
                label: 'Figures',
                type: 'repeater',
                itemLabel: 'label',
                fields: [
                    { key: 'value', label: 'Number', type: 'number' },
                    { key: 'prefix', label: 'Before the number', type: 'text', placeholder: '' },
                    { key: 'suffix', label: 'After the number', type: 'text', placeholder: '+' },
                    { key: 'label', label: 'Label', type: 'i18n' },
                ],
            },
        ],
        defaults: { items: [] },
    },
    finder: {
        label: 'Symptom finder',
        description: 'Visitors tap symptoms and see matching conditions.',
        fields: [
            eyebrow,
            title,
            { key: 'subtitle', label: 'Subtitle', type: 'i18nTextarea' },
            {
                key: 'items',
                label: 'Symptoms',
                type: 'repeater',
                itemLabel: 'label',
                fields: [
                    { key: 'label', label: 'Symptom', type: 'i18n' },
                    { key: 'slugs', label: 'Condition slugs', type: 'text', help: 'Comma-separated, e.g. hearing-loss, tinnitus' },
                ],
            },
        ],
        defaults: { title: { en: 'What are you *feeling*?', ar: 'بماذا *تشعر*؟' }, items: [] },
    },
    anatomy: {
        label: 'Anatomy explorer',
        description: 'Interactive head drawing. Lists published conditions by area automatically.',
        fields: [eyebrow, title, { key: 'subtitle', label: 'Subtitle', type: 'i18nTextarea' }],
        defaults: { title: { en: 'Explore by area', ar: 'استكشف حسب المنطقة' } },
    },
    specialties: {
        label: 'Specialties (stacking cards)',
        description: 'Cards that stack as you scroll; each links to its area of conditions.',
        fields: [
            eyebrow,
            title,
            {
                key: 'items',
                label: 'Cards',
                type: 'repeater',
                itemLabel: 'title',
                fields: [
                    { key: 'area', label: 'Area (for the link)', type: 'select', options: AREA_OPTIONS },
                    { key: 'title', label: 'Title', type: 'i18n' },
                    { key: 'text', label: 'Text', type: 'i18nTextarea' },
                    { key: 'image', label: 'Image', type: 'image' },
                ],
            },
        ],
        defaults: { items: [] },
    },
    technology: {
        label: 'Technology (dark)',
        description: 'Dark section with an expanding image and feature cards.',
        fields: [
            eyebrow,
            title,
            { key: 'text', label: 'Text', type: 'i18nTextarea' },
            { key: 'image', label: 'Image', type: 'image' },
            {
                key: 'items',
                label: 'Features',
                type: 'repeater',
                itemLabel: 'title',
                fields: [
                    { key: 'title', label: 'Title', type: 'i18n' },
                    { key: 'text', label: 'Text', type: 'i18nTextarea' },
                ],
            },
        ],
        defaults: { items: [] },
    },
    timeline: {
        label: 'Credentials timeline',
        description: 'Horizontal scroll of milestones (pins on desktop).',
        fields: [
            eyebrow,
            title,
            {
                key: 'items',
                label: 'Milestones',
                type: 'repeater',
                itemLabel: 'title',
                fields: [
                    { key: 'year', label: 'Year / short label', type: 'text' },
                    { key: 'title', label: 'Title', type: 'i18n' },
                    { key: 'text', label: 'Text', type: 'i18nTextarea' },
                    { key: 'image', label: 'Image', type: 'image' },
                ],
            },
        ],
        defaults: { items: [] },
    },
    journey: {
        label: 'Patient journey',
        description: 'Numbered steps joined by an animated line.',
        fields: [
            eyebrow,
            title,
            {
                key: 'items',
                label: 'Steps',
                type: 'repeater',
                itemLabel: 'title',
                fields: [
                    { key: 'title', label: 'Title', type: 'i18n' },
                    { key: 'text', label: 'Text', type: 'i18nTextarea' },
                ],
            },
        ],
        defaults: { items: [] },
    },
    press: {
        label: 'Press & publications',
        description: '3D tilting cards for articles and journal features.',
        fields: [
            eyebrow,
            title,
            {
                key: 'items',
                label: 'Items',
                type: 'repeater',
                itemLabel: 'outlet',
                fields: [
                    { key: 'outlet', label: 'Publication', type: 'text' },
                    { key: 'title', label: 'Title', type: 'i18n' },
                    { key: 'image', label: 'Image', type: 'image' },
                ],
            },
        ],
        defaults: { items: [] },
    },
    gallery: {
        label: 'Photo gallery',
        description: 'Parallax photo collage with a short intro.',
        fields: [
            eyebrow,
            title,
            { key: 'text', label: 'Text', type: 'i18nTextarea' },
            {
                key: 'images',
                label: 'Photos',
                type: 'repeater',
                itemLabel: 'src',
                fields: [
                    { key: 'src', label: 'Photo', type: 'image' },
                    { key: 'caption', label: 'Caption (alt text)', type: 'i18n' },
                ],
            },
        ],
        defaults: { images: [] },
    },
    certificates: {
        label: 'Certificates',
        description: 'Framed certificates on a dark background.',
        fields: [
            eyebrow,
            title,
            {
                key: 'images',
                label: 'Certificates',
                type: 'repeater',
                itemLabel: 'caption',
                fields: [
                    { key: 'src', label: 'Image', type: 'image' },
                    { key: 'caption', label: 'Caption', type: 'i18n' },
                ],
            },
        ],
        defaults: { images: [] },
    },
    before_after: {
        label: 'Before & after',
        description:
            'Category tabs and drag-to-compare sliders. Shows cases from Content › Before & after that are published and have consent confirmed.',
        fields: [
            eyebrow,
            title,
            { key: 'subtitle', label: 'Subtitle', type: 'i18nTextarea' },
            { key: 'limit', label: 'How many cases to show (0 = all)', type: 'number' },
            { key: 'show_link', label: 'Show "See all results" button', type: 'toggle' },
        ],
        defaults: { title: { en: 'Real *results*', ar: 'نتائج *حقيقية*' }, limit: 0 },
    },
    testimonials: {
        label: 'Testimonials',
        description: 'Shows published testimonials from Content › Testimonials.',
        fields: [eyebrow, title],
        defaults: {},
    },
    faq: {
        label: 'FAQ',
        description: 'Shows published questions from Content › FAQs.',
        fields: [eyebrow, title],
        defaults: {},
    },
    image_text: {
        label: 'Image + text',
        description: 'Two columns: an image in the teardrop shape and paragraphs.',
        fields: [
            eyebrow,
            title,
            { key: 'text', label: 'Text (blank line = new paragraph)', type: 'i18nTextarea' },
            { key: 'image', label: 'Image', type: 'image' },
            { key: 'reverse', label: 'Image on the other side', type: 'toggle' },
        ],
        defaults: {},
    },
    rich_text: {
        label: 'Text block',
        description: 'Simple heading and paragraphs.',
        fields: [eyebrow, title, { key: 'text', label: 'Text (blank line = new paragraph)', type: 'i18nTextarea' }],
        defaults: {},
    },
    cta: {
        label: 'Call to action',
        description: 'Gradient banner with booking, phone and WhatsApp buttons.',
        fields: [
            title,
            { key: 'text', label: 'Text', type: 'i18nTextarea' },
            { key: 'button_label', label: 'Button label', type: 'i18n' },
            { key: 'button_url', label: 'Button link', type: 'url' },
        ],
        defaults: { button_url: '/contact' },
    },
};

export const NEWS_CATEGORY_OPTIONS = [
    { value: 'press', label: 'Magazine or newspaper article' },
    { value: 'interview', label: 'Interview (TV, YouTube)' },
    { value: 'podcast', label: 'Podcast or radio' },
    { value: 'event', label: 'Conference or talk' },
    { value: 'award', label: 'Award' },
];

export interface CollectionSchema {
    label: string;
    singular: string;
    description: string;
    titleKey: string;
    subtitle?: (item: any) => string;
    image?: string;
    publicPath?: (item: any) => string;
    fields: Field[];
    defaults: Record<string, any>;
}

export const collectionSchemas: Record<string, CollectionSchema> = {
    services: {
        label: 'Conditions & treatments',
        singular: 'condition',
        description: 'Each condition gets its own page and appears in the anatomy explorer and conditions list.',
        titleKey: 'title',
        subtitle: (i) => AREA_OPTIONS.find((a) => a.value === i.area)?.label ?? i.area,
        image: 'image',
        publicPath: (i) => `/conditions/${i.slug}`,
        fields: [
            { key: 'title', label: 'Name', type: 'i18n' },
            { key: 'slug', label: 'URL slug', type: 'text', help: 'Leave empty to generate from the English name.' },
            { key: 'area', label: 'Area', type: 'select', options: AREA_OPTIONS },
            { key: 'summary', label: 'Summary', type: 'i18nTextarea' },
            { key: 'symptoms', label: 'Common signs (one per line)', type: 'i18nList' },
            { key: 'treatments', label: 'Treatments (one per line)', type: 'i18nList' },
            { key: 'image', label: 'Image (optional)', type: 'image' },
            { key: 'featured', label: 'Featured', type: 'toggle' },
            { key: 'is_published', label: 'Published', type: 'toggle' },
            { key: 'sort', label: 'Sort order', type: 'number' },
        ],
        defaults: { area: 'ear', is_published: true, featured: false, sort: 99, symptoms: { en: [], ar: [] }, treatments: { en: [], ar: [] } },
    },
    news: {
        label: 'News',
        singular: 'news item',
        description: 'The doctor’s media coverage. Add a link, a YouTube video, a PDF or photos: the News page shows each one the right way.',
        titleKey: 'title',
        subtitle: (i) =>
            [NEWS_CATEGORY_OPTIONS.find((c) => c.value === i.category)?.label, i.source, i.published_at?.slice(0, 7)].filter(Boolean).join(' · '),
        image: 'image',
        publicPath: (i) => (i.slug ? `/news/${i.slug}` : '/news'),
        fields: [
            { key: 'category', label: 'Type of news', type: 'select', options: NEWS_CATEGORY_OPTIONS },
            { key: 'title', label: 'Title', type: 'i18n', help: 'One language is enough. Visitors see it in both.' },
            { key: 'source', label: 'Magazine, channel or event', type: 'text', placeholder: 'ENT Today' },
            {
                key: 'url',
                label: 'Link',
                type: 'url',
                placeholder: 'https://…',
                help: 'Magazine article, YouTube interview, podcast, Facebook post… YouTube videos play inside the website.',
            },
            { key: 'file', label: 'PDF', type: 'pdf' },
            { key: 'image', label: 'Main photo', type: 'image', help: 'Leave empty for YouTube: the video’s own picture is used.' },
            { key: 'gallery', label: 'More photos', type: 'repeater', itemLabel: 'src', fields: [{ key: 'src', label: 'Photo', type: 'image' }] },
            { key: 'excerpt', label: 'Short description', type: 'i18nTextarea' },
            {
                key: 'body',
                label: 'Full text (optional, blank line = new paragraph)',
                type: 'i18nTextarea',
                help: 'With a full text, the news item gets its own page.',
            },
            { key: 'slug', label: 'URL slug', type: 'text', help: 'Only used with a full text. Leave empty to generate from the English title.' },
            { key: 'published_at', label: 'Date', type: 'date' },
            { key: 'is_published', label: 'Published', type: 'toggle' },
        ],
        defaults: { category: 'press', is_published: true, published_at: new Date().toISOString().slice(0, 10), gallery: [] },
    },
    articles: {
        label: 'Articles',
        singular: 'article',
        description: 'Medical and academic articles. For simple posts written for patients, use Blog.',
        titleKey: 'title',
        subtitle: (i) => [i.source, i.published_at ?? 'No date'].filter(Boolean).join(' · '),
        image: 'cover',
        publicPath: (i) => `/articles/${i.slug}`,
        fields: [
            { key: 'title', label: 'Title', type: 'i18n' },
            { key: 'slug', label: 'URL slug', type: 'text', help: 'Leave empty to generate from the English title.' },
            { key: 'source', label: 'Journal or publisher', type: 'text', placeholder: 'The Laryngoscope' },
            { key: 'url', label: 'Link to the original (journal, PubMed, DOI)', type: 'url', placeholder: 'https://…' },
            { key: 'file', label: 'Full text PDF', type: 'pdf', help: 'Upload only papers the doctor is allowed to share.' },
            { key: 'excerpt', label: 'Summary', type: 'i18nTextarea' },
            { key: 'body', label: 'Text (blank line = new paragraph)', type: 'i18nTextarea' },
            { key: 'cover', label: 'Cover image', type: 'image' },
            { key: 'published_at', label: 'Publish date', type: 'date' },
            { key: 'is_published', label: 'Published', type: 'toggle' },
        ],
        defaults: { is_published: true, published_at: new Date().toISOString().slice(0, 10) },
    },
    publications: {
        label: 'Research papers',
        singular: 'research paper',
        description: 'The doctor’s papers in medical journals, listed on the Articles page. Each one links to its page on PubMed or the journal.',
        titleKey: 'title',
        subtitle: (i) => [i.journal, i.published_at?.slice(0, 4)].filter(Boolean).join(' · '),
        publicPath: (i) => `/articles?paper=${i.id}`,
        fields: [
            { key: 'title', label: 'Title of the paper', type: 'textarea', help: 'As published. It is shown the same way in English and Arabic.' },
            {
                key: 'authors',
                label: 'Authors',
                type: 'textarea',
                placeholder: 'Farrag TY, Tufano RP',
                help: 'The doctor’s name (Farrag TY) is shown in bold.',
            },
            { key: 'journal', label: 'Journal', type: 'text', placeholder: 'The Laryngoscope' },
            { key: 'citation', label: 'Date, volume and pages', type: 'text', placeholder: '2007 Jan;117(1):129-32' },
            { key: 'url', label: 'Link (PubMed, journal or DOI)', type: 'url', placeholder: 'https://pubmed.ncbi.nlm.nih.gov/…' },
            { key: 'published_at', label: 'Publication date', type: 'date', help: 'Papers are grouped by year. The day is never shown.' },
            { key: 'is_published', label: 'Published', type: 'toggle' },
        ],
        defaults: { is_published: true, published_at: new Date().toISOString().slice(0, 10) },
    },
    blog: {
        label: 'Blog',
        singular: 'blog post',
        description: 'Simple posts for patients and families, in everyday language.',
        titleKey: 'title',
        subtitle: (i) => i.published_at ?? 'No date',
        image: 'cover',
        publicPath: (i) => `/blog/${i.slug}`,
        fields: [
            { key: 'title', label: 'Title', type: 'i18n' },
            { key: 'slug', label: 'URL slug', type: 'text', help: 'Leave empty to generate from the English title.' },
            { key: 'excerpt', label: 'Short introduction', type: 'i18nTextarea' },
            { key: 'body', label: 'Text (blank line = new paragraph)', type: 'i18nTextarea' },
            { key: 'cover', label: 'Cover image', type: 'image' },
            { key: 'published_at', label: 'Publish date', type: 'date' },
            { key: 'is_published', label: 'Published', type: 'toggle' },
        ],
        defaults: { is_published: true, published_at: new Date().toISOString().slice(0, 10) },
    },
    faqs: {
        label: 'FAQs',
        singular: 'question',
        description: 'Questions shown in any FAQ section.',
        titleKey: 'question',
        fields: [
            { key: 'question', label: 'Question', type: 'i18n' },
            { key: 'answer', label: 'Answer', type: 'i18nTextarea' },
            { key: 'is_published', label: 'Published', type: 'toggle' },
            { key: 'sort', label: 'Sort order', type: 'number' },
        ],
        defaults: { is_published: true, sort: 99 },
    },
    cases: {
        label: 'Before & after',
        singular: 'case',
        description: 'A case appears on the website only when it is published AND patient consent is confirmed.',
        titleKey: 'title',
        subtitle: (i) => `${i.category ?? ''}${i.consent ? '' : ' · consent missing (hidden)'}`,
        image: 'after_image',
        fields: [
            {
                key: 'category',
                label: 'Category',
                type: 'select',
                options: [
                    { value: 'rhinoplasty', label: 'Nose' },
                    { value: 'reanimation', label: 'Facial paralysis' },
                    { value: 'reconstruction', label: 'Skin cancer reconstruction' },
                    { value: 'facial', label: 'Facial plastics' },
                    { value: 'ear', label: 'Ear' },
                    { value: 'neck', label: 'Head & neck' },
                    { value: 'other', label: 'Other' },
                ],
            },
            { key: 'title', label: 'Title', type: 'i18n' },
            { key: 'caption', label: 'Short description', type: 'i18nTextarea' },
            { key: 'before_image', label: 'Before photo', type: 'image' },
            { key: 'after_image', label: 'After photo (same angle and crop)', type: 'image' },
            { key: 'consent', label: 'Written patient consent confirmed', type: 'toggle', help: 'Required. Without it the case stays hidden.' },
            { key: 'is_published', label: 'Published', type: 'toggle' },
            { key: 'sort', label: 'Sort order', type: 'number' },
        ],
        defaults: { category: 'rhinoplasty', consent: false, is_published: true, sort: 99 },
    },
    testimonials: {
        label: 'Testimonials',
        singular: 'testimonial',
        description: 'Shown in any Testimonials section. Only publish with the patient’s consent.',
        titleKey: 'quote',
        subtitle: (i) => i.author?.en ?? '',
        image: 'image',
        fields: [
            { key: 'quote', label: 'Quote', type: 'i18nTextarea' },
            { key: 'author', label: 'Author', type: 'i18n' },
            { key: 'image', label: 'Image (optional)', type: 'image' },
            { key: 'is_published', label: 'Published', type: 'toggle' },
            { key: 'sort', label: 'Sort order', type: 'number' },
        ],
        defaults: { is_published: true, sort: 99 },
    },
};

export const settingsSchemas: Record<string, { label: string; description: string; fields: Field[] }> = {
    site: {
        label: 'Clinic details',
        description: 'Name, contact details, address, hours and social links used across the website.',
        fields: [
            { key: 'name', label: 'Site name', type: 'i18n' },
            { key: 'tagline', label: 'Tagline', type: 'i18n' },
            { key: 'logo', label: 'Logo', type: 'image' },
            { key: 'phone', label: 'Phone', type: 'text' },
            { key: 'whatsapp', label: 'WhatsApp number (international, digits only)', type: 'text', placeholder: '2015…' },
            { key: 'email', label: 'Email', type: 'text' },
            { key: 'address', label: 'Address', type: 'i18n' },
            { key: 'map_query', label: 'Google Maps search text', type: 'text' },
            {
                key: 'hours',
                label: 'Opening hours',
                type: 'repeater',
                itemLabel: 'days',
                fields: [
                    { key: 'days', label: 'Days', type: 'i18n' },
                    { key: 'time', label: 'Hours', type: 'i18n' },
                ],
            },
            { key: 'socials.facebook', label: 'Facebook URL', type: 'url' },
            { key: 'socials.instagram', label: 'Instagram URL', type: 'url' },
            { key: 'socials.youtube', label: 'YouTube URL', type: 'url' },
            { key: 'socials.linkedin', label: 'LinkedIn URL', type: 'url' },
            { key: 'socials.tiktok', label: 'TikTok URL', type: 'url' },
        ],
    },
    header: {
        label: 'Header',
        description: 'The bar at the top of every page. Navigation links are managed under Menus.',
        fields: [
            { key: 'brand_name', label: 'Name beside the logo', type: 'i18n', help: 'Leave empty to use the clinic name from Site settings.' },
            { key: 'brand_title', label: 'Short title under the name', type: 'i18n', help: 'Keep it to two or three words.' },
            { key: 'cta_label', label: 'Button label', type: 'i18n' },
            { key: 'cta_url', label: 'Button link', type: 'url' },
            { key: 'show_phone', label: 'Show phone button', type: 'toggle' },
            { key: 'announcement', label: 'Announcement bar (leave empty to hide)', type: 'i18n' },
        ],
    },
    footer: {
        label: 'Footer',
        description: 'The closing area of every page. Link columns are managed under Menus › Footer.',
        fields: [
            { key: 'about', label: 'About text', type: 'i18nTextarea' },
            { key: 'big_text', label: 'Large gradient line', type: 'i18n' },
            { key: 'copyright', label: 'Copyright', type: 'i18n' },
            { key: 'disclaimer', label: 'Medical disclaimer', type: 'i18nTextarea' },
        ],
    },
    seo: {
        label: 'SEO & sharing',
        description: 'Defaults used when a page has no specific value.',
        fields: [{ key: 'default_image', label: 'Default sharing image', type: 'image' }],
    },
};
