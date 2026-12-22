import { defineConfig } from 'vite';
import talk from './server/talk.mjs';
export default defineConfig({
  plugins: [talk()], // the conversations, see server/talk.mjs
  server: { port: 5180, strictPort: true, watch: { ignored: ['**/public/map/**', '**/data/**'] }, fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.phone/**'] } },
  worker: { format: 'es' },
  build: { target: 'es2022' },
});
