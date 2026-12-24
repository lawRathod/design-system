// JSX types for Solid. Add `import 'prats-ui/solid'` once, anywhere in the app.
import type { JSX } from 'solid-js';
import type { PrCompare, PrDropzone, PrFooter, PrHeader, PrSlider, PrThemeToggle, PrZoom } from './index.js';

type Props<Element extends HTMLElement, Keys extends keyof Element = never> =
  Omit<JSX.HTMLAttributes<Element>, Keys> & Partial<Pick<Element, Keys>>;

declare module 'solid-js' {
  namespace JSX {
    interface IntrinsicElements {
      'pr-compare': Props<PrCompare, 'label' | 'value'>;
      'pr-dropzone': Props<PrDropzone, 'accept' | 'label' | 'hint' | 'multiple' | 'paste' | 'disabled'> & {
        'on:pr-files'?: (event: CustomEvent<File[]>) => void;
      };
      'pr-footer': Props<PrFooter, 'source'>;
      'pr-header': Props<PrHeader, 'name' | 'home'>;
      'pr-slider': Props<PrSlider, 'label' | 'name' | 'unit' | 'hint' | 'marks' | 'min' | 'max' | 'step' | 'value' | 'disabled'>;
      'pr-theme-toggle': Props<PrThemeToggle>;
      'pr-zoom': Props<PrZoom, 'label'>;
    }
  }
}
