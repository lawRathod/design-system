import { css, html, LitElement } from 'lit';
import { base, define } from './shared.js';
import './theme-toggle.js';

/** The bar every app shares: the prats.page mark, the app's name, theme toggle. */
export class PrHeader extends LitElement {
  static override properties = { name: {}, home: {} };
  declare name: string;
  declare home: string;

  constructor() {
    super();
    this.name = '';
    this.home = 'https://www.prats.page/';
  }

  static override styles = [base, css`
    :host {
      position: sticky; top: 0; z-index: 10; display: block;
      border-bottom: 1px solid var(--pr-border);
      background: color-mix(in srgb, var(--pr-bg) 85%, transparent);
      -webkit-backdrop-filter: saturate(180%) blur(14px);
      backdrop-filter: saturate(180%) blur(14px);
    }
    header {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: 0.5rem 1rem; min-height: 3.75rem; padding: 0.75rem 1.25rem;
      max-width: var(--pr-header-width, var(--pr-width)); margin-inline: auto;
    }
    .brand { display: flex; align-items: center; gap: 0.625rem; font-weight: 650; letter-spacing: -0.02em; }
    .mark {
      display: inline-flex; align-items: center; gap: 0.125rem;
      font: 500 1.0625rem/1.2 var(--pr-font-mono); letter-spacing: -0.04em;
    }
    .cursor { width: 0.5rem; height: 1.0625rem; background: var(--pr-accent); animation: drift 9s ease-in-out infinite; }
    @keyframes drift {
      33% { background: light-dark(#8b5cf6, #a78bfa); }
      66% { background: light-dark(#14b8a6, #2dd4bf); }
    }
    @media (prefers-reduced-motion: reduce) { .cursor { animation: none; } }
    .end { display: flex; align-items: center; gap: 0.75rem; font-size: var(--pr-text-sm); }
  `];

  override render() {
    return html`<header>
      <div class="brand">
        <a class="mark" href=${this.home} aria-label="prats.page, home">pr<span class="cursor"></span></a>
        <span>${this.name}</span>
      </div>
      <div class="end"><slot></slot><pr-theme-toggle></pr-theme-toggle></div>
    </header>`;
  }
}

define('pr-header', PrHeader);
