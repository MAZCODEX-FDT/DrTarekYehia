import 'lenis/dist/lenis.css';
import { ReactLenis, type LenisRef } from 'lenis/react';
import { useEffect, useRef, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from './gsap';

/** Lenis smooth scroll driven by the GSAP ticker so ScrollTrigger stays in sync. */
export default function SmoothScroll({ children, routeKey }: { children: ReactNode; routeKey: string }) {
    const lenisRef = useRef<LenisRef>(null);

    useEffect(() => {
        const update = (time: number) => lenisRef.current?.lenis?.raf(time * 1000);
        gsap.ticker.add(update);
        gsap.ticker.lagSmoothing(0);
        const lenis = lenisRef.current?.lenis;
        lenis?.on('scroll', ScrollTrigger.update);
        return () => {
            gsap.ticker.remove(update);
            lenis?.off('scroll', ScrollTrigger.update);
        };
    }, []);

    // New page: jump to top, then let ScrollTrigger re-measure once layout settles.
    useEffect(() => {
        lenisRef.current?.lenis?.scrollTo(0, { immediate: true, force: true });
        const id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
        const onLoad = () => ScrollTrigger.refresh();
        window.addEventListener('load', onLoad);
        document.fonts?.ready.then(() => ScrollTrigger.refresh());
        return () => {
            window.clearTimeout(id);
            window.removeEventListener('load', onLoad);
        };
    }, [routeKey]);

    return (
        <ReactLenis
            root
            ref={lenisRef}
            options={{ autoRaf: false, lerp: 0.1, anchors: { offset: -96 }, allowNestedScroll: true, autoToggle: true, stopInertiaOnNavigate: true }}
        >
            {children}
        </ReactLenis>
    );
}
