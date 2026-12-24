import { readdirSync, readFileSync, statSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { catalog } from './site/catalog.js';
import { writeTokens } from './site/tokens.js';

const root = import.meta.dirname;
const tokensFile = resolve(root, 'src/css/tokens.css');

function sources(dir: string): string {
  return readdirSync(dir)
    .filter((name) => !['node_modules', 'dist', 'public', '.git'].includes(name))
    .map((name) => {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) return sources(path);
      return /\.(html|jsx?|tsx?|vue|svelte|njk)$/.test(name) ? readFileSync(path, 'utf8') : '';
    })
    .join('\n');
}

/** Which app uses which component, read from the submodules themselves so it can't go stale. */
function findUsage(): Record<string, string[]> {
  const projects = resolve(root, 'projs');
  const apps = readdirSync(projects).map((app) => ({ app, code: sources(join(projects, app)) }));
  return Object.fromEntries(catalog.flatMap(({ entries }) => entries).map(({ id, match }) => {
    const pattern = new RegExp(match.startsWith('pr-') ? `(?<![\\w-])${match}(?![\\w])` : match);
    return [id, apps.filter(({ code }) => pattern.test(code)).map(({ app }) => app)];
  }));
}

/** Dev only: lets the token panel save into src/css/tokens.css. */
function tokenWriter(): Plugin {
  return {
    name: 'token-writer',
    apply: 'serve',
    configureServer(server) {
      server.ws.on('tokens:save', async (edits: Record<string, string>, client) => {
        try {
          await writeFile(tokensFile, writeTokens(await readFile(tokensFile, 'utf8'), edits));
          client.send('tokens:saved', {});
        } catch (error) {
          client.send('tokens:failed', { message: error instanceof Error ? error.message : String(error) });
        }
      });
    },
  };
}

export default defineConfig({
  root: 'site',
  base: process.env.SITE_BASE ?? '/',
  plugins: [tokenWriter()],
  define: { __USAGE__: JSON.stringify(findUsage()) },
  resolve: {
    alias: [
      { find: /^prats-ui$/, replacement: resolve(root, 'src/index.ts') },
      { find: /^prats-ui\/(.+\.css)$/, replacement: resolve(root, 'src/css/$1') },
    ],
  },
  build: { outDir: '../site-dist', emptyOutDir: true },
  server: { fs: { allow: [root] } },
});
