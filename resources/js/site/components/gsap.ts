import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

// Register once for the whole site.
gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Splits a heading into masked words for the slide-up reveal (word split keeps Arabic letters joined).
 * `.reveal-word` in app.css gives each word room for tall marks and deep Arabic tails.
 */
export const splitWords = (target: gsap.DOMTarget) => SplitText.create(target, { type: 'words', mask: 'words', wordsClass: 'reveal-word' });

export { gsap, ScrollTrigger, SplitText, useGSAP };
