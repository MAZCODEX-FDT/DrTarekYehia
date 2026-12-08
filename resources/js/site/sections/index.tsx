import type { ComponentType } from 'react';
import Anatomy from './Anatomy';
import BeforeAfter from './BeforeAfter';
import Certificates from './Certificates';
import Cta from './Cta';
import Faq from './Faq';
import Finder from './Finder';
import Gallery from './Gallery';
import Hero from './Hero';
import ImageText from './ImageText';
import Journey from './Journey';
import Manifesto from './Manifesto';
import Marquee from './Marquee';
import PageHero from './PageHero';
import Press from './Press';
import RichText from './RichText';
import Specialties from './Specialties';
import Stats from './Stats';
import Technology from './Technology';
import Testimonials from './Testimonials';
import Timeline from './Timeline';

/** Section type → component. Keep in sync with resources/js/admin/sections.ts. */
export const sectionComponents: Record<string, ComponentType<{ data: Record<string, any> }>> = {
    hero: Hero,
    page_hero: PageHero,
    marquee: Marquee,
    manifesto: Manifesto,
    anatomy: Anatomy,
    specialties: Specialties,
    technology: Technology,
    timeline: Timeline,
    journey: Journey,
    press: Press,
    gallery: Gallery,
    testimonials: Testimonials,
    faq: Faq,
    cta: Cta,
    image_text: ImageText,
    certificates: Certificates,
    rich_text: RichText,
    stats: Stats,
    finder: Finder,
    before_after: BeforeAfter,
};
