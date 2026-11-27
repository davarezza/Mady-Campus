import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import inertia from '@inertiajs/vite';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.jsx'],
            refresh: true,
        }),
        react(),
        inertia(),
        tailwindcss(),
        VitePWA({
            registerType: 'autoUpdate',
            outDir: 'public',
            buildBase: '/',
            scope: '/',
            workbox: {
                globPatterns: ['build/**/*.{js,css,woff2}'],
                navigateFallback: null,
            },
            integration: {
                beforeBuildServiceWorker(options) {
                    for (const entry of options.workbox.additionalManifestEntries ?? []) {
                        if (entry.url === 'manifest.webmanifest') {
                            entry.url = 'build/manifest.webmanifest';
                        }
                    }
                },
            },
            manifest: {
                name: 'MaDy',
                short_name: 'MaDy',
                description: 'Temukan partner belajar yang cocok',
                theme_color: '#F3F0DF',
                background_color: '#FFFDF9',
                display: 'standalone',
                orientation: 'portrait',
                start_url: '/',
                icons: [
                    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
                    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
                ],
            },
        }),
    ],
});
