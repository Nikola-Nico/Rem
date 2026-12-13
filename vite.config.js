import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';

export default defineConfig({
    plugins: [
        laravel({
            input: [
                // REM website (public pages)
                'resources/css/app.css', 'resources/css/pages.css',
                'resources/js/app.js', 'resources/js/site.js', 'resources/js/apartment.js',
                // REM Invest (investor portal) and REM Admin
                'resources/js/invest.js', 'resources/js/admin.js',
                'resources/css/invest-app.css', 'resources/css/admin-app.css',
                // sign-in and "no access" pages
                'resources/css/gate.css',
            ],
            refresh: true,
        }),
    ],
    build: { chunkSizeWarningLimit: 900 },
    server: {
        watch: {
            ignored: ['**/storage/framework/views/**'],
        },
    },
});
