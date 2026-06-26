import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import process from 'node:process';

const certKeyPath = path.join(process.cwd(), './certs/chrononote.test.key');
const certCrtPath = path.join(process.cwd(), './certs/chrononote.test.crt');
const certsExist = fs.existsSync(certKeyPath) && fs.existsSync(certCrtPath);

// https://vite.dev/config/
export default defineConfig({
    plugins: [react()],
    server: {
        host: '0.0.0.0',
        port: 5173,
        strictPort: true,
        https: {
            key: fs.readFileSync(
                (path.join(process.cwd(), './certs/chrononote.test.key'))
            ),
            cert: fs.readFileSync(
                (path.join(process.cwd(), './certs/chrononote.test.crt'))
            ),
        }
    }
});
