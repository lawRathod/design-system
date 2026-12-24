import { css, html, LitElement } from 'lit';
import { getTheme, onThemeChange, setTheme } from '../theme.js';
import { base, define, moon, sun } from './shared.js';

/** Switches between light and dark, and remembers the choice. */
export class PrThemeToggle extends LitElement {
  static override styles = [base, css`
    :host { display: inline-flex; }
    button {
      display: grid; place-items: center;
      width: var(--pr-control-sm); height: var(--pr-control-sm);
      padding: 0; border: 0; border-radius: var(--pr-radius-sm);
      background: none; color: var(--pr-text-muted); cursor: pointer;
    }
    button:hover { color: var(--pr-text); }
  `];

  #stop?: () => void;

  override connectedCallback() {
    super.connectedCallback();
    this.#stop = onThemeChange(() => this.requestUpdate());
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#stop?.();
  }

  override render() {
    const next = getTheme() === 'dark' ? 'light' : 'dark';
    return html`<button type="button" aria-label="Switch to ${next} theme" @click=${() => setTheme(next)}>
      ${next === 'light' ? sun : moon}
    </button>`;
  }
}

define('pr-theme-toggle', PrThemeToggle);
