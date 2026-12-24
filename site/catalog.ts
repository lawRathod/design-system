export interface Entry {
  id: string;
  name: string;
  /** What to look for in app source: a class or a tag. */
  match: string;
  about: string;
  html: string;
  /** Extra usage shown under the markup, for things markup can't say. */
  js?: string;
}

const segmented = (name: string, options: string[]) => `<fieldset class="pr-segmented" aria-label="${name}">
${options.map((option, i) => `  <label><input type="radio" name="${name}" value="${option.toLowerCase()}"${i ? '' : ' checked'}>${option}</label>`).join('\n')}
</fieldset>`;

const photo = (id: string, a: string, b: string, c: string) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><title>${id}</title><rect width="800" height="500" fill="${a}"/><circle cx="560" cy="170" r="70" fill="${c}"/><path d="M0 500 260 180 430 380 540 270 800 500z" fill="${b}"/></svg>`,
)}`;
const before = photo('before', '#a9c7e8', '#33506b', '#fff3cf');
const after = photo('after', '#1c1c1f', '#8d8d93', '#ffffff');

export const catalog: { group: string; entries: Entry[] }[] = [
  {
    group: 'App shell',
    entries: [
      {
        id: 'header', name: 'Header', match: 'pr-header',
        about: 'Every app starts with this. The mark links back to prats.page; put app status or links in the slot.',
        html: `<pr-header name="bgrem">
  <span class="pr-status" data-tone="success">Online</span>
</pr-header>`,
      },
      {
        id: 'intro', name: 'Intro', match: 'pr-intro',
        about: 'What the tool does, in one heading and one sentence.',
        html: `<div class="pr-intro">
  <h1>Remove image backgrounds</h1>
  <p>Runs in your browser. Your images are never uploaded.</p>
</div>`,
      },
      {
        id: 'workspace', name: 'Workspace', match: 'pr-workspace',
        about: 'Controls on the left, results on the right. Stacks on small screens.',
        html: `<div class="pr-workspace">
  <div class="pr-panel">Controls</div>
  <div class="pr-panel">Results</div>
</div>`,
      },
      {
        id: 'layout', name: 'Stack, row, grid, divider', match: 'pr-(?:stack|row|grid|divider)',
        about: 'Spacing helpers, so apps need little CSS of their own. Wrap the page in pr-container.',
        html: `<div class="pr-stack">
  <div class="pr-row pr-row--between"><span>Row, pushed apart</span><span>End</span></div>
  <hr class="pr-divider">
  <div class="pr-grid"><div class="pr-panel">Grid</div><div class="pr-panel">Grid</div></div>
</div>`,
      },
      {
        id: 'theme-toggle', name: 'Theme toggle', match: 'pr-(?:theme-toggle|header)',
        about: 'Already inside the header. Follows the OS until someone picks a side.',
        html: `<pr-theme-toggle></pr-theme-toggle>`,
      },
      {
        id: 'footer', name: 'Footer', match: 'pr-footer',
        about: 'One line about the app, plus links to its source and the other projects.',
        html: `<pr-footer source="https://github.com/lawRathod/bgrem">No tracking, no uploads.</pr-footer>`,
      },
    ],
  },
  {
    group: 'Actions',
    entries: [
      {
        id: 'button', name: 'Button', match: 'pr-button',
        about: 'Use one primary per view. Set aria-busy while work is running and the spinner appears. Works on links too.',
        html: `<div class="pr-row">
  <button class="pr-button pr-button--primary">Generate</button>
  <button class="pr-button">Download</button>
  <button class="pr-button pr-button--ghost">Reset</button>
  <button class="pr-button pr-button--danger">Clear results</button>
  <button class="pr-button pr-button--primary" aria-busy="true" disabled>Generating…</button>
</div>
<div class="pr-row">
  <button class="pr-button pr-button--sm">Small</button>
  <button class="pr-button pr-button--sm pr-button--icon" aria-label="Add">+</button>
  <button class="pr-button" disabled>Disabled</button>
  <a class="pr-link" href="#button">Text link</a>
</div>`,
      },
      {
        id: 'segmented', name: 'Segmented control', match: 'pr-segmented',
        about: 'Two to four choices that switch a mode. Radio buttons underneath, so arrow keys work.',
        html: segmented('Mode', ['Single', 'Benchmark']),
      },
    ],
  },
  {
    group: 'Input',
    entries: [
      {
        id: 'dropzone', name: 'Dropzone', match: 'pr-dropzone',
        about: 'Click, drop or paste a file. Checks the type on drop, which browsers do not.',
        html: `<pr-dropzone accept="image/*" paste label="Drop an image, or click to browse" hint="PNG, JPG or WebP">
  <button class="pr-button pr-button--sm">Try a sample</button>
</pr-dropzone>`,
        js: `dropzone.addEventListener('pr-files', (event) => load(event.detail[0]));`,
      },
      {
        id: 'field', name: 'Field, input, select, textarea', match: 'pr-(?:field|input|select|textarea)',
        about: 'A field ties a label and hint to any native control.',
        html: `<div class="pr-grid">
  <label class="pr-field">
    <span class="pr-label">File name</span>
    <input class="pr-input" placeholder="mask.png">
    <span class="pr-hint">Used when you download.</span>
  </label>
  <label class="pr-field">
    <span class="pr-label">Model</span>
    <select class="pr-select"><option>ISNet (170 MB)</option><option>MODNet (25 MB)</option></select>
  </label>
  <label class="pr-field">
    <span class="pr-label">Image URL</span>
    <input class="pr-input" value="not a url" aria-invalid="true">
    <span class="pr-hint">Start with https://</span>
  </label>
  <label class="pr-field">
    <span class="pr-label">Notes</span>
    <textarea class="pr-textarea"></textarea>
  </label>
</div>`,
      },
      {
        id: 'group', name: 'Input group', match: 'pr-group',
        about: 'An input joined to the button that acts on it.',
        html: `<div class="pr-group">
  <input class="pr-input" type="url" placeholder="Paste an image URL" aria-label="Image URL">
  <button class="pr-button">Load</button>
</div>`,
      },
      {
        id: 'slider', name: 'Slider', match: 'pr-slider',
        about: 'For values people tune by eye. Fires native input and change events and works in forms.',
        html: `<pr-slider label="3D strength" min="0" max="60" value="28" unit="px" marks="Flat,Subtle,Deep" hint="Updates the preview as you drag."></pr-slider>`,
        js: `slider.addEventListener('input', () => render(slider.value));`,
      },
      {
        id: 'switch', name: 'Switch and checkbox', match: 'pr-(?:switch|check)',
        about: 'A switch takes effect at once. A checkbox waits for a submit.',
        html: `<div class="pr-stack">
  <label class="pr-switch">Swap eyes <input type="checkbox" role="switch" checked></label>
  <label class="pr-check"><input type="checkbox" checked> Keep original size</label>
</div>`,
      },
    ],
  },
  {
    group: 'Feedback',
    entries: [
      {
        id: 'status', name: 'Status', match: 'pr-status',
        about: 'What is happening right now. Add role="status" when the text changes on its own.',
        html: `<div class="pr-row">
  <span class="pr-status">Idle</span>
  <span class="pr-status" data-tone="busy">Loading model</span>
  <span class="pr-status" data-tone="success">Done</span>
  <span class="pr-status" data-tone="warning">Offline</span>
  <span class="pr-status" data-tone="danger">Failed</span>
</div>`,
      },
      {
        id: 'progress', name: 'Progress', match: 'pr-progress',
        about: 'Leave out value while the total is unknown.',
        html: `<div class="pr-stack">
  <progress class="pr-progress" value="62" max="100" aria-label="Downloading model"></progress>
  <progress class="pr-progress" aria-label="Starting"></progress>
</div>`,
      },
      {
        id: 'steps', name: 'Steps', match: 'pr-steps',
        about: 'Where someone is in a fixed sequence.',
        html: `<ol class="pr-steps">
  <li data-state="done">Upload</li>
  <li aria-current="step">Convert</li>
  <li>Export</li>
</ol>`,
      },
      {
        id: 'alert', name: 'Alert', match: 'pr-alert',
        about: 'Stays until handled. Say what went wrong and what to do next. Use role="alert" for errors.',
        html: `<div class="pr-stack">
  <div class="pr-alert" data-tone="danger" role="alert">
    The model didn't download. Check your connection and try again.
    <button class="pr-button pr-button--ghost pr-button--sm">Dismiss</button>
  </div>
  <div class="pr-alert" data-tone="warning">WebGPU isn't available here, so this will be slower.</div>
</div>`,
      },
      {
        id: 'toast', name: 'Toast', match: '\\btoast\\(',
        about: 'Confirms something that already worked, then leaves. Not for errors people must act on.',
        html: `<div class="pr-row">
  <button class="pr-button" data-demo="toast">Show a toast</button>
</div>`,
        js: `import { toast } from 'prats-ui';

toast('Copied', { tone: 'success' });`,
      },
      {
        id: 'badge', name: 'Badge', match: 'pr-badge',
        about: 'A short, fixed fact about the thing next to it.',
        html: `<div class="pr-row">
  <span class="pr-badge">On-device</span>
  <span class="pr-badge" data-tone="accent">New</span>
  <span class="pr-badge" data-tone="success">WebGPU ready</span>
  <span class="pr-badge" data-tone="warning">Slow</span>
  <span class="pr-badge" data-tone="danger">Unsupported</span>
</div>`,
      },
      {
        id: 'loading', name: 'Spinner and skeleton', match: 'pr-(?:spinner|skeleton)',
        about: 'A spinner for short waits, a skeleton where content will land.',
        html: `<div class="pr-stack">
  <span class="pr-spinner" role="img" aria-label="Loading"></span>
  <div class="pr-skeleton" style="height: 4rem"></div>
</div>`,
      },
      {
        id: 'empty', name: 'Empty state', match: 'pr-empty',
        about: 'Holds the place of a result and says how to get one.',
        html: `<div class="pr-empty">
  <strong>No image yet</strong>
  <p>Drop a photo on the left and the result appears here.</p>
</div>`,
      },
    ],
  },
  {
    group: 'Content',
    entries: [
      {
        id: 'panel', name: 'Panel', match: 'pr-panel',
        about: 'The one bordered container. Groups related controls or a result. Don\'t nest them.',
        html: `<section class="pr-panel">
  <h2>Settings</h2>
  <p class="pr-hint">Panels space their children evenly.</p>
</section>`,
      },
      {
        id: 'figure', name: 'Figure and zoom', match: 'pr-(?:figure|media|zoom)',
        about: 'An image, canvas or video with a caption and an action. Wrap it in pr-zoom to open it full screen. Transparent areas show a checkerboard.',
        html: `<figure class="pr-figure">
  <figcaption>Original <a class="pr-button pr-button--sm" href="${before}" download="original.svg">Download</a></figcaption>
  <pr-zoom label="View original full size"><img class="pr-media" src="${before}" alt="Mountains under a pale sun"></pr-zoom>
</figure>`,
      },
      {
        id: 'compare', name: 'Compare', match: 'pr-compare',
        about: 'Before and after in the same spot. Drag, or use the arrow keys.',
        html: `<pr-compare label="Compare photo and depth map">
  <img slot="before" src="${before}" alt="Photo">
  <img slot="after" src="${after}" alt="Depth map">
</pr-compare>`,
      },
      {
        id: 'table', name: 'Table', match: 'pr-table',
        about: 'Put pr-num on number columns so digits line up. The wrapper scrolls on small screens.',
        html: `<div class="pr-table-wrap">
  <table class="pr-table">
    <thead><tr><th scope="col">Model</th><th scope="col" class="pr-num">Size</th><th scope="col" class="pr-num">Total</th><th scope="col">Status</th></tr></thead>
    <tbody>
      <tr><th scope="row">ISNet</th><td class="pr-num">170 MB</td><td class="pr-num">4.2s</td><td><span class="pr-status" data-tone="success">OK</span></td></tr>
      <tr><th scope="row">MODNet</th><td class="pr-num">25 MB</td><td class="pr-num">900ms</td><td><span class="pr-status" data-tone="danger">Error</span></td></tr>
    </tbody>
  </table>
</div>`,
      },
      {
        id: 'list', name: 'Description list', match: 'pr-list',
        about: 'Terms and what they mean, between hairlines.',
        html: `<dl class="pr-list">
  <div><dt>Images</dt><dd>JPG, PNG or WebP in, PNG out.</dd></div>
  <div><dt>Video</dt><dd>MP4 or MKV, up to 480 frames.</dd></div>
</dl>`,
      },
      {
        id: 'meta', name: 'Meta', match: 'pr-meta',
        about: 'Small facts about a result: timing, dimensions, license.',
        html: `<div class="pr-meta"><span>1280 × 800</span><span>Load 1.2s</span><span>Inference 840ms</span></div>`,
      },
    ],
  },
  {
    group: 'Overlays',
    entries: [
      {
        id: 'dialog', name: 'Dialog', match: 'pr-dialog',
        about: 'For a decision that has to come first. Native, so focus and Esc are handled.',
        html: `<button class="pr-button" commandfor="demo-dialog" command="show-modal">Clear results</button>
<dialog class="pr-dialog" id="demo-dialog" aria-labelledby="demo-title">
  <h2 id="demo-title">Clear all results?</h2>
  <p>The masks you haven't downloaded will be gone.</p>
  <form method="dialog">
    <button class="pr-button">Keep them</button>
    <button class="pr-button pr-button--danger">Clear results</button>
  </form>
</dialog>`,
      },
      {
        id: 'tooltip', name: 'Tooltip', match: 'data-tooltip',
        about: 'Names an icon button on hover and focus. The button still needs an aria-label.',
        html: `<button class="pr-button pr-button--icon" aria-label="Add image" data-tooltip="Add image">+</button>`,
      },
    ],
  },
];
