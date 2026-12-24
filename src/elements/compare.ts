import { css, html, LitElement } from 'lit';
import { base, define } from './shared.js';

/** Before and after on top of each other, with a handle to wipe between them. */
export class PrCompare extends LitElement {
  static override properties = { label: {}, value: { type: Number } };
  declare label: string;
  declare value: number;

  constructor() {
    super();
    this.label = 'Compare before and after';
    this.value = 50;
  }

  static override styles = [base, css`
    :host { display: block; }
    .frame { position: relative; display: grid; overflow: hidden; border: 1px solid var(--pr-border); border-radius: var(--pr-radius); }
    .frame:has(:focus-visible) { outline: 2px solid var(--pr-accent); outline-offset: 2px; }
    ::slotted(*) { grid-area: 1 / 1; display: block; width: 100%; height: 100%; object-fit: contain; }
    ::slotted([slot="after"]) { clip-path: inset(0 0 0 var(--at)); }
    .handle { position: absolute; inset-block: 0; left: var(--at); width: 2px; margin-left: -1px; background: #fff; box-shadow: 0 0 0 1px rgb(0 0 0 / 0.35); pointer-events: none; }
    .handle::after {
      content: ""; position: absolute; top: 50%; left: 50%; width: 1.5rem; height: 1.5rem; translate: -50% -50%;
      border-radius: 50%; background: #fff; box-shadow: 0 0 0 1px rgb(0 0 0 / 0.35);
    }
    input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: ew-resize; }
  `];

  override updated() {
    this.style.setProperty('--at', `${this.value}%`);
  }

  override render() {
    return html`<div class="frame">
      <slot name="before"></slot><slot name="after"></slot>
      <div class="handle"></div>
      <input type="range" min="0" max="100" step="0.5" .value=${String(this.value)} aria-label=${this.label}
        @input=${(event: Event) => { this.value = Number((event.currentTarget as HTMLInputElement).value); }}>
    </div>`;
  }
}

define('pr-compare', PrCompare);
