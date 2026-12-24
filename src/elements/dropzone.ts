import { css, html, LitElement, nothing } from 'lit';
import { accepts } from '../accept.js';
import { base, define, upload } from './shared.js';

/**
 * Pick files by click, drop or (with `paste`) from the clipboard.
 * Fires `pr-files` with `detail: File[]`. Slot extra actions, like "Try a sample".
 */
export class PrDropzone extends LitElement {
  static override properties = {
    accept: {},
    label: {},
    hint: {},
    multiple: { type: Boolean },
    paste: { type: Boolean },
    disabled: { type: Boolean, reflect: true },
    over: { state: true },
    error: { state: true },
  };
  declare accept: string;
  declare label: string;
  declare hint: string;
  declare multiple: boolean;
  declare paste: boolean;
  declare disabled: boolean;
  declare private over: boolean;
  declare private error: string;

  constructor() {
    super();
    this.accept = '';
    this.label = 'Drop a file, or click to browse';
    this.hint = '';
    this.multiple = false;
    this.paste = false;
    this.disabled = false;
    this.over = false;
    this.error = '';
  }

  static override styles = [base, css`
    :host { display: block; }
    .zone {
      position: relative; display: grid; justify-items: center; align-content: center; gap: 0.25rem;
      min-height: 10rem; padding: 1.5rem;
      border: 1px dashed var(--pr-border-strong); border-radius: var(--pr-radius-lg);
      background: var(--pr-surface); text-align: center;
      transition: border-color var(--pr-duration) var(--pr-ease), background var(--pr-duration) var(--pr-ease);
    }
    .zone:hover { border-color: var(--pr-text-muted); }
    .zone.over {
      border-color: var(--pr-accent); border-style: solid;
      background: color-mix(in srgb, var(--pr-accent) 8%, var(--pr-surface));
    }
    .zone:has(input:focus-visible) { outline: 2px solid var(--pr-accent); outline-offset: 2px; }
    input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
    input::file-selector-button { cursor: pointer; }
    svg { margin-bottom: 0.375rem; color: var(--pr-text-muted); }
    .over svg { color: var(--pr-accent); }
    .label { font-size: var(--pr-text-sm); font-weight: 500; }
    .hint, .error { font-size: var(--pr-text-xs); line-height: 1.5; color: var(--pr-text-muted); }
    .error { color: var(--pr-danger); }
    ::slotted(*) { position: relative; z-index: 1; margin-top: 0.5rem; }
    :host([disabled]) .zone { opacity: 0.5; }
    :host([disabled]) input { cursor: not-allowed; }
  `];

  override connectedCallback() {
    super.connectedCallback();
    document.addEventListener('paste', this.#onPaste);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('paste', this.#onPaste);
  }

  #onPaste = (event: ClipboardEvent) => {
    // Pasting files anywhere works; pasting text into a field is left alone.
    const files = event.clipboardData?.files;
    if (this.paste && files?.length) {
      event.preventDefault();
      this.#take(files);
    }
  };

  #take(list: FileList) {
    if (this.disabled) return;
    const files = [...list].slice(0, this.multiple ? undefined : 1);
    const good = files.filter((file) => accepts(file, this.accept));
    const bad = files.find((file) => !good.includes(file));
    this.error = bad ? `${bad.name} isn't a supported file type.` : '';
    if (good.length) this.dispatchEvent(new CustomEvent('pr-files', { detail: good, bubbles: true, composed: true }));
  }

  #onChange(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    if (input.files?.length) this.#take(input.files);
    input.value = ''; // So picking the same file again still fires.
  }

  #onDrop(event: DragEvent) {
    event.preventDefault();
    this.over = false;
    if (event.dataTransfer?.files.length) this.#take(event.dataTransfer.files);
  }

  override render() {
    return html`<div class="zone ${this.over ? 'over' : ''}"
      @dragover=${(event: DragEvent) => { event.preventDefault(); this.over = !this.disabled; }}
      @dragleave=${() => { this.over = false; }}
      @drop=${this.#onDrop}>
      <input type="file" aria-label=${this.label} accept=${this.accept || nothing}
        ?multiple=${this.multiple} ?disabled=${this.disabled} @change=${this.#onChange}>
      ${upload}
      <span class="label">${this.label}</span>
      ${this.hint ? html`<span class="hint">${this.hint}</span>` : nothing}
      <span class="error" role="alert">${this.error}</span>
      <slot></slot>
    </div>`;
  }
}

define('pr-dropzone', PrDropzone);
