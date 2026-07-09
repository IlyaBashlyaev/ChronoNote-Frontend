import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import process from 'node:process';

// https://vite.dev/config/
const keyPath = path.join(process.cwd(), './docker/nginx/certs/chrononote.test.key');
const certPath = path.join(process.cwd(), './docker/nginx/certs/chrononote.test.crt');
const httpsConfig = fs.existsSync(keyPath) && fs.existsSync(certPath)
    ? { key: fs.readFileSync(keyPath), cert: fs.readFileSync(certPath) }
    : undefined;

export default defineConfig({
    plugins: [react()],
    server: {
        host: '0.0.0.0',
        port: 5173,
        strictPort: true,
        https: httpsConfig,
    }
});
