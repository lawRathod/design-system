import 'prats-ui/fonts.css';
import 'prats-ui/styles.css';
import './site.css';
import { html, nothing, render } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { toast } from 'prats-ui';
import tokensCss from '../src/css/tokens.css?raw';
import { catalog, type Entry } from './catalog.js';
import { parseTokens, type Token } from './tokens.js';

declare const __USAGE__: Record<string, string[]>;

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast('Copied', { tone: 'success' });
  } catch {
    toast('Your browser blocked the clipboard', { tone: 'danger' });
  }
}

/* Components */
const shorten = (code: string) => code.replace(/data:image\/svg\+xml,[^"]+/g, 'photo.jpg');

function entryView({ id, name, about, html: markup, js }: Entry) {
  const usedIn = __USAGE__[id] ?? [];
  const code = shorten(js ? `${markup}\n\n${js}` : markup);
  return html`<section class="entry" id=${id} aria-labelledby="${id}-name">
    <div class="pr-row">
      <h3 id="${id}-name">${name}</h3>
      ${usedIn.map((app) => html`<span class="pr-badge">${app}</span>`)}
    </div>
    <p>${about}</p>
    <div class="demo">${unsafeHTML(markup)}</div>
    <details>
      <summary>Code</summary>
      <div class="code">
        <pre tabindex="0"><code>${code}</code></pre>
        <button class="pr-button pr-button--sm" type="button" @click=${() => copy(code)}>Copy</button>
      </div>
    </details>
  </section>`;
}

const count = catalog.reduce((sum, { entries }) => sum + entries.length, 0);

render(html`
  <div class="pr-intro">
    <h1>Design system</h1>
    <p>${count} components shared by the apps on prats.page. Badges show which apps use each one. Change a token and everything here follows.</p>
  </div>
  <pre tabindex="0"><code>bun add prats-ui

import 'prats-ui/fonts.css';
import 'prats-ui/styles.css';
import 'prats-ui';</code></pre>
  ${catalog.map(({ group, entries }) => html`<div class="group"><h2>${group}</h2>${entries.map(entryView)}</div>`)}
`, byId('main'));

function renderNav(query = '') {
  const wanted = query.trim().toLowerCase();
  const groups = catalog
    .map(({ group, entries }) => ({ group, entries: entries.filter(({ name }) => name.toLowerCase().includes(wanted)) }))
    .filter(({ entries }) => entries.length);
  render(html`
    ${groups.map(({ group, entries }) => html`<h2>${group}</h2>${entries.map(({ id, name }) => html`<a href="#${id}">${name}</a>`)}`)}
    ${groups.length ? nothing : html`<p class="pr-hint">Nothing matches.</p>`}`, byId('nav'));

  const shown = new Set(groups.flatMap(({ entries }) => entries.map(({ id }) => id)));
  for (const entry of document.querySelectorAll<HTMLElement>('.entry')) entry.hidden = !shown.has(entry.id);
  for (const group of document.querySelectorAll<HTMLElement>('.group')) group.hidden = !group.querySelector('.entry:not([hidden])');
}

renderNav();
byId<HTMLInputElement>('filter').addEventListener('input', (event) => renderNav((event.currentTarget as HTMLInputElement).value));
document.querySelector('[data-demo="toast"]')?.addEventListener('click', () => toast('Mask downloaded', { tone: 'success' }));
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();

/* Tokens */
let tokens = parseTokens(tokensCss);
let edits: Record<string, string> = {};
const canSave = Boolean(import.meta.hot);

function edit(token: Token, value: string) {
  if (value === token.value) delete edits[token.name];
  else edits[token.name] = value;
  if (edits[token.name]) document.documentElement.style.setProperty(token.name, value);
  else document.documentElement.style.removeProperty(token.name);
  renderTokens();
}

function tokenView(token: Token) {
  const label = token.name.replace('--pr-', '');
  const value = edits[token.name] ?? token.value;
  const [light = '', dark = ''] = value.match(/#[0-9a-f]{6}/gi) ?? [];
  const pick = (event: Event) => (event.currentTarget as HTMLInputElement).value;
  return html`<div class="token" ?data-edited=${token.name in edits}>
    <span>${label}</span>
    ${token.color
      ? html`<div>
          <input type="color" aria-label="${label}, light" .value=${light} @input=${(event: Event) => edit(token, `light-dark(${pick(event)}, ${dark})`)}>
          <input type="color" aria-label="${label}, dark" .value=${dark} @input=${(event: Event) => edit(token, `light-dark(${light}, ${pick(event)})`)}>
        </div>`
      : html`<input class="pr-input" aria-label=${label} .value=${value} @change=${(event: Event) => edit(token, pick(event).trim() || token.value)}>`}
  </div>`;
}

function renderTokens() {
  const groups = [...new Set(tokens.map(({ group }) => group))];
  render(groups.map((group) => html`
    <h3>${group}${group === 'Color' ? html`<span><span>Light</span><span>Dark</span></span>` : nothing}</h3>
    ${tokens.filter((token) => token.group === group).map(tokenView)}`), byId('tokens'));

  const changed = Object.keys(edits).length;
  byId('edited').textContent = changed ? `${changed} changed` : '';
  byId<HTMLButtonElement>('save').disabled = changed === 0;
  byId<HTMLButtonElement>('reset').disabled = changed === 0;
}

function clearEdits() {
  for (const name of Object.keys(edits)) document.documentElement.style.removeProperty(name);
  edits = {};
  renderTokens();
}

// The published site has no disk to write to, so it copies the changes instead.
if (!canSave) byId('save').textContent = 'Copy changes';
byId('save').addEventListener('click', () => {
  if (canSave) import.meta.hot?.send('tokens:save', edits);
  else void copy(Object.entries(edits).map(([name, value]) => `${name}: ${value};`).join('\n'));
});
byId('reset').addEventListener('click', clearEdits);
renderTokens();

if (import.meta.hot) {
  import.meta.hot.on('tokens:saved', () => toast('Saved to tokens.css', { tone: 'success' }));
  import.meta.hot.on('tokens:failed', ({ message }: { message: string }) => toast(message, { tone: 'danger' }));
  // Runs after a save, and when the file is edited by hand.
  import.meta.hot.accept('../src/css/tokens.css?raw', (module) => {
    if (!module) return;
    tokens = parseTokens(module.default);
    clearEdits();
  });
}
