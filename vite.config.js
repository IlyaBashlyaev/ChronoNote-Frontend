import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';

// https://vite.dev/config/
export default defineConfig({
    plugins: [react()],
    server: {
        https: {
            key: fs.readFileSync('./certs/chrononote.test.crt'),
            cert: fs.readFileSync('./certs/chrononote.test.key'),
        },
        host: 'chrononote.app',
        port: 3000
    }
});
