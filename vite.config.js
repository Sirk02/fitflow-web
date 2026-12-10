import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
// GitHub Actions sets GITHUB_SHA: the footer shows which commit each environment is running.
const commit = (process.env.GITHUB_SHA || 'local').slice(0, 7);

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(`${version} (${commit})`),
  },
});
