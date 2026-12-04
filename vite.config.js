import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Same security header as firebase.json. "connect-src 'none'" stops the page from
// sending anything over the network, so CV text cannot leave the browser.
// `npm run preview` uses it, so you can check the production build behaves.
const CSP =
  "default-src 'self'; connect-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; " +
  "font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  preview: {
    headers: { 'Content-Security-Policy': CSP },
  },
  test: {
    environment: 'node',
  },
});
