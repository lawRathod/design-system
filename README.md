# prats-ui

The design system shared by the small apps on [prats.page](https://www.prats.page/shipped/): tokens, CSS components and [Lit](https://lit.dev) web components. It works in plain HTML, Solid, Eleventy or anything else that renders HTML.

## See and change it

```bash
bun install
bun run dev
```

The site shows every component live, with its code and the apps that use it. Edit tokens in the right-hand panel and press **Save to tokens.css** to write them to `src/css/tokens.css`.

## Use it in an app

```bash
bun add prats-ui
```

```js
import 'prats-ui'; // the <pr-*> elements
import 'prats-ui/fonts.css'; // Inter and JetBrains Mono, self-hosted
import 'prats-ui/styles.css'; // tokens and the pr-* classes
```

```html
<pr-header name="my-app"></pr-header>
<main class="pr-container">
  <button class="pr-button pr-button--primary">Generate</button>
</main>
```

- With Solid, add `import type {} from 'prats-ui/solid'` once to get JSX types.
- All styles sit in the `pr` cascade layer, so an app's own CSS always wins.
- To avoid a flash for people who picked a theme, put this in `<head>`:

  ```html
  <script>try { const t = localStorage.getItem('theme'); if (t) document.documentElement.dataset.theme = t; } catch {}</script>
  ```

## Add a component

1. If the browser already has the control, style it with a class in `src/css`. Write an element in `src/elements` only when it needs behavior.
2. Add it to `site/catalog.ts`. `bun run test` fails if you forget, and also checks that token colors stay readable.

## Try unreleased changes in an app

```bash
bun run try funnel
cd projs/funnel && bun run dev
```

This copies the current build into the app. Run it again after each change, and `bun install --force` in the app to go back to the released version.

## Release

Publish a GitHub release with the next version as its tag. You don't need to edit `package.json` first:

```bash
gh release create v0.2.0 --generate-notes
```

The [release workflow](.github/workflows/release.yml) then publishes to npm, updates each app in `projs/`, builds it, pushes it to the app's `main`, and records the new submodule commits here. An app that fails to build is left alone and the run is marked as failed. A prerelease goes to npm under `next` and doesn't touch the apps.

### One-time setup

1. Publish the first version by hand, because npm only accepts a trusted publisher for a package that exists:

   ```bash
   bunx npm login
   bun run build
   bun publish --access public
   ```

2. On npmjs.com, open the package settings and add a trusted publisher: GitHub Actions, `lawRathod/design-system`, workflow `release.yml`, with `npm publish` allowed. It expires unless a release publishes through it within 2 days, so add it just before your second release.
3. Create a fine-grained GitHub token with **Contents: read and write** on `design-system`, `bgrem` and `funnel`. Save it here as the `APPS_TOKEN` Actions secret.
4. In the repo's Pages settings, set the source to **GitHub Actions**.
