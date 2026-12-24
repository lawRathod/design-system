import { PrCompare } from './elements/compare.js';
import { PrDropzone } from './elements/dropzone.js';
import { PrFooter } from './elements/footer.js';
import { PrHeader } from './elements/header.js';
import { PrSlider } from './elements/slider.js';
import { PrThemeToggle } from './elements/theme-toggle.js';
import { PrToaster, toast } from './elements/toaster.js';
import { PrZoom } from './elements/zoom.js';
import { restoreTheme } from './theme.js';

restoreTheme();

export { getTheme, onThemeChange, setTheme, type Theme } from './theme.js';
export type { ToastTone } from './elements/toaster.js';
export { PrCompare, PrDropzone, PrFooter, PrHeader, PrSlider, PrThemeToggle, PrToaster, PrZoom, toast };

declare global {
  interface HTMLElementTagNameMap {
    'pr-compare': PrCompare;
    'pr-dropzone': PrDropzone;
    'pr-footer': PrFooter;
    'pr-header': PrHeader;
    'pr-slider': PrSlider;
    'pr-theme-toggle': PrThemeToggle;
    'pr-toaster': PrToaster;
    'pr-zoom': PrZoom;
  }
  interface HTMLElementEventMap {
    'pr-files': CustomEvent<File[]>;
  }
}
