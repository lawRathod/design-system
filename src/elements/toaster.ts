import { css, html, LitElement } from 'lit';
import { base, define } from './shared.js';

export type ToastTone = 'neutral' | 'success' | 'danger';
interface Toast { id: number; message: string; tone: ToastTone }

/** Created by toast(); there is no need to place it yourself. */
export class PrToaster extends LitElement {
  static override properties = { toasts: { state: true } };
  declare private toasts: Toast[];
  #next = 0;

  constructor() {
    super();
    this.toasts = [];
  }

  static override styles = [base, css`
    :host {
      position: fixed; inset: auto 1rem 1rem auto; display: grid; gap: 0.5rem; justify-items: end;
      margin: 0; padding: 0; border: 0; background: none; overflow: visible; pointer-events: none;
    }
    .toast {
      display: flex; align-items: center; gap: 0.625rem; max-width: min(24rem, calc(100vw - 2rem)); padding: 0.625rem 0.875rem;
      border-radius: var(--pr-radius); background: var(--pr-text); color: var(--pr-bg);
      box-shadow: var(--pr-shadow); font-size: var(--pr-text-sm); font-weight: 500;
      animation: in var(--pr-duration) var(--pr-ease);
    }
    .success::before, .danger::before { content: ""; flex: none; width: 0.5rem; height: 0.5rem; border-radius: 50%; }
    .success::before { background: #22c55e; }
    .danger::before { background: #ef4444; }
    @keyframes in { from { opacity: 0; transform: translateY(8px); } }
    @media (prefers-reduced-motion: reduce) { .toast { animation: none; } }
  `];

  show(message: string, tone: ToastTone, duration: number) {
    const id = this.#next++;
    this.toasts = [...this.toasts, { id, message, tone }];
    setTimeout(() => { this.toasts = this.toasts.filter((toast) => toast.id !== id); }, duration);
  }

  override render() {
    return html`<div role="status" style="display: contents">${this.toasts.map((toast) => html`<div class="toast ${toast.tone}">${toast.message}</div>`)}</div>`;
  }
}

define('pr-toaster', PrToaster);

/** Confirms something that already happened. Use an alert for errors people must act on. */
export function toast(message: string, options: { tone?: ToastTone; duration?: number } = {}): void {
  let toaster = document.querySelector<PrToaster>('pr-toaster');
  if (!toaster) {
    toaster = document.createElement('pr-toaster') as PrToaster;
    toaster.popover = 'manual';
    document.body.append(toaster);
  }
  // Re-showing lifts it above any dialog opened since.
  if (toaster.matches(':popover-open')) toaster.hidePopover();
  toaster.showPopover();
  toaster.show(message, options.tone ?? 'neutral', options.duration ?? 4000);
}
