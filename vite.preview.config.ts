import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { cpSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

/**
 * Builds the static GitHub Pages preview of the public website.
 *   npm run build:preview   (PREVIEW_BASE defaults to /DrTarekYehia/)
 */
export default defineConfig({
    root: resolve(__dirname, 'resources/js/preview'),
    base: process.env.PREVIEW_BASE ?? '/DrTarekYehia/',
    publicDir: false,
    plugins: [
        react(),
        tailwindcss(),
        {
            name: 'copy-site-assets',
            closeBundle() {
                const out = resolve(__dirname, 'dist-preview');
                cpSync(resolve(__dirname, 'public/images'), resolve(out, 'images'), { recursive: true });
                if (existsSync(resolve(__dirname, 'public/favicon.png'))) cpSync(resolve(__dirname, 'public/favicon.png'), resolve(out, 'favicon.png'));
            },
        },
    ],
    resolve: { alias: { '@': resolve(__dirname, 'resources/js') } },
    build: { outDir: resolve(__dirname, 'dist-preview'), emptyOutDir: true },
});
