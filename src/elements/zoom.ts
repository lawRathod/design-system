import { css, html, LitElement } from 'lit';
import { base, define } from './shared.js';

/** Wrap an <img> or <canvas>: click to see it full screen, Esc or click to close. */
export class PrZoom extends LitElement {
  static override properties = { label: {} };
  declare label: string;

  constructor() {
    super();
    this.label = 'View full size';
  }

  static override styles = [base, css`
    :host { display: block; }
    .open { display: block; width: 100%; padding: 0; border: 0; border-radius: var(--pr-radius); background: none; cursor: zoom-in; }
    dialog {
      width: 100vw; height: 100dvh; max-width: none; max-height: none; padding: 2rem;
      border: 0; background: transparent; cursor: zoom-out;
    }
    dialog[open] { display: grid; place-items: center; }
    dialog::backdrop { background: rgb(0 0 0 / 0.88); }
    .stage { display: contents; }
    .stage > * { max-width: 100%; max-height: calc(100dvh - 4rem); object-fit: contain; border-radius: var(--pr-radius); }
    .close {
      position: fixed; top: 1rem; right: 1rem; width: 2.5rem; height: 2.5rem; padding: 0;
      border: 0; border-radius: 50%; background: rgb(255 255 255 / 0.16); color: #fff; font-size: 1.375rem; line-height: 1; cursor: pointer;
    }
    .close:hover { background: rgb(255 255 255 / 0.28); }
  `];

  #scroll = '';

  #open() {
    const source = this.querySelector<HTMLImageElement | HTMLCanvasElement>('img, canvas');
    const dialog = this.renderRoot.querySelector('dialog');
    const stage = this.renderRoot.querySelector('.stage');
    if (!source || !dialog || !stage) return;

    let copy: HTMLImageElement | HTMLCanvasElement;
    if (source instanceof HTMLCanvasElement) {
      copy = document.createElement('canvas');
      copy.width = source.width;
      copy.height = source.height;
      copy.getContext('2d')?.drawImage(source, 0, 0);
    } else {
      copy = document.createElement('img');
      copy.src = source.currentSrc || source.src;
      copy.alt = source.alt;
    }
    stage.replaceChildren(copy);
    this.#scroll = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    dialog.showModal();
  }

  #closed() {
    document.documentElement.style.overflow = this.#scroll;
    this.renderRoot.querySelector('.stage')?.replaceChildren();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    const dialog = this.renderRoot.querySelector('dialog');
    if (dialog?.open) {
      dialog.close();
      this.#closed();
    }
  }

  override render() {
    return html`
      <button class="open" type="button" aria-label=${this.label} aria-haspopup="dialog" @click=${this.#open}><slot></slot></button>
      <dialog aria-label=${this.label} @close=${this.#closed}
        @click=${(event: Event) => (event.currentTarget as HTMLDialogElement).close()}>
        <div class="stage"></div>
        <button class="close" type="button" aria-label="Close">×</button>
      </dialog>`;
  }
}

define('pr-zoom', PrZoom);
