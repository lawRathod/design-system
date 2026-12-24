import { css, html, LitElement, nothing } from 'lit';
import { base, define } from './shared.js';

/** A labelled range with its value shown. Fires native `input` and `change`; works in forms. */
export class PrSlider extends LitElement {
  static formAssociated = true;
  static override shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static override properties = {
    label: {},
    name: { reflect: true },
    unit: {},
    hint: {},
    marks: {},
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    value: { type: Number },
    disabled: { type: Boolean, reflect: true },
  };
  declare label: string;
  declare name: string;
  declare unit: string;
  declare hint: string;
  /** Comma-separated words spread under the track, e.g. "Flat,Subtle,Deep". */
  declare marks: string;
  declare min: number;
  declare max: number;
  declare step: number;
  declare value: number;
  declare disabled: boolean;

  #internals = this.attachInternals();

  constructor() {
    super();
    this.label = '';
    this.name = '';
    this.unit = '';
    this.hint = '';
    this.marks = '';
    this.min = 0;
    this.max = 100;
    this.step = 1;
    this.value = 0;
    this.disabled = false;
  }

  static override styles = [base, css`
    :host { display: block; font-size: var(--pr-text-sm); }
    .top, .marks { display: flex; justify-content: space-between; gap: 0.75rem; }
    label { font-weight: 500; }
    output { color: var(--pr-text-muted); font-variant-numeric: tabular-nums; }
    input {
      display: block; width: 100%; height: 1.5rem; margin: 0.125rem 0 0; appearance: none; background: none; cursor: pointer;
      --track: linear-gradient(to right, var(--pr-accent) var(--fill), var(--pr-border-strong) var(--fill));
    }
    input:focus-visible { border-radius: var(--pr-radius-sm); }
    input::-webkit-slider-runnable-track { height: 0.25rem; border-radius: 1rem; background: var(--track); }
    input::-moz-range-track { height: 0.25rem; border-radius: 1rem; background: var(--track); }
    input::-webkit-slider-thumb {
      appearance: none; width: 1.125rem; height: 1.125rem; margin-top: -0.4375rem;
      border: 2px solid var(--pr-accent); border-radius: 50%; background: var(--pr-bg);
    }
    input::-moz-range-thumb {
      width: 1.125rem; height: 1.125rem; border: 2px solid var(--pr-accent); border-radius: 50%; background: var(--pr-bg);
    }
    .marks, .hint { color: var(--pr-text-muted); font-size: var(--pr-text-xs); line-height: 1.5; }
    .hint { margin: 0.25rem 0 0; }
    :host([disabled]) { opacity: 0.5; }
    :host([disabled]) input { cursor: not-allowed; }
  `];

  override updated() {
    this.#internals.setFormValue(this.disabled ? null : String(this.value));
  }

  formResetCallback() {
    this.value = Number(this.getAttribute('value') ?? this.min);
  }

  override render() {
    const fill = ((this.value - this.min) / (this.max - this.min || 1)) * 100;
    return html`
      <div class="top">
        <label for="range">${this.label}</label>
        <output for="range">${this.value}${this.unit}</output>
      </div>
      <input id="range" type="range" style="--fill: ${fill}%"
        min=${this.min} max=${this.max} step=${this.step} .value=${String(this.value)}
        aria-valuetext="${this.value}${this.unit}" aria-describedby=${this.hint ? 'hint' : nothing}
        ?disabled=${this.disabled}
        @input=${(event: Event) => { this.value = Number((event.currentTarget as HTMLInputElement).value); }}
        @change=${() => this.dispatchEvent(new Event('change', { bubbles: true }))}>
      ${this.marks ? html`<div class="marks" aria-hidden="true">${this.marks.split(',').map((mark) => html`<span>${mark.trim()}</span>`)}</div>` : nothing}
      ${this.hint ? html`<p class="hint" id="hint">${this.hint}</p>` : nothing}`;
  }
}

define('pr-slider', PrSlider);
