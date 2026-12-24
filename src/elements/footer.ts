import { css, html, LitElement, nothing } from 'lit';
import { base, define } from './shared.js';

/** Closing line for an app, with links to its source and the other projects. */
export class PrFooter extends LitElement {
  static override properties = { source: {} };
  declare source: string;

  constructor() {
    super();
    this.source = '';
  }

  static override styles = [base, css`
    :host { display: block; padding: 0 1.25rem 2.5rem; color: var(--pr-text-muted); font-size: var(--pr-text-sm); }
    footer {
      display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.5rem 2rem;
      max-width: calc(var(--pr-width) - 2.5rem); margin-inline: auto; padding-top: 1.5rem;
      border-top: 1px solid var(--pr-border);
    }
    nav { display: flex; gap: 1.25rem; }
    a:hover { color: var(--pr-accent); }
  `];

  override render() {
    return html`<footer>
      <span><slot></slot></span>
      <nav aria-label="Footer">
        <a href="https://www.prats.page/shipped/">More projects</a>
        ${this.source ? html`<a href=${this.source}>Source</a>` : nothing}
      </nav>
    </footer>`;
  }
}

define('pr-footer', PrFooter);
