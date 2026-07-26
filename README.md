# @sveltestyle/sv

An [`sv`](https://svelte.dev/docs/cli/overview) add-on that sets up
[SvelteStyle](https://sveltestyle.dev) in a SvelteKit project: the
[`@sveltestyle/library`](https://www.npmjs.com/package/@sveltestyle/library)
Svelte 5 component library and CSS design system, plus an optional app shell,
a customisable theme file, a demo page, and docs for AI coding assistants.

## Usage

Create a new SvelteKit app with SvelteStyle already set up:

```bash
npx sv create my-app --add @sveltestyle/sv
```

Or add it to an existing SvelteKit project, from the project root:

```bash
npx sv add @sveltestyle/sv
```

`sv` asks a few questions (see [Options](#options)) and then offers to install
dependencies. If you skip that step, run `npm install` afterwards.

### Non-interactive

Pass every option up front to skip the prompts (handy in scripts and CI):

```bash
npx sv add @sveltestyle/sv="layout:floating+theme:starter+demo:yes+aiDocs:yes"
```

## Options

| Option | Values | Default | What it does |
|--------|--------|---------|--------------|
| `layout` | `floating` \| `bar` \| `rail` \| `none` | `floating` | Which app shell to generate (see below). `none` only wires up the library. |
| `theme` | `starter` \| `default` | `starter` | `starter` writes `src/lib/theme.css` with every design token so you can edit it. `default` uses the library's built-in theme. |
| `demo` | `yes` \| `no` | `yes` | Replaces `src/routes/+page.svelte` with a page showing off the components. |
| `aiDocs` | `yes` \| `no` | `yes` | Adds `AGENTS.md` and a `CLAUDE.md` that imports it. |

### Layouts

All three shells take their navigation from `src/lib/nav.js`, mark the current
route as active, and include a light/dark `ThemeToggle`.

| Value | Shell | Built from |
|-------|-------|------------|
| `floating` | Floating top card + floating sidebar | `FloatingTopLayout` + `FloatingLeftLayout` |
| `bar` | Classic top bar + left sidebar | `TopBarLayout` + `LeftBarLayout` |
| `rail` | Narrow icon-only sidebar (labels become tooltips) | `IconRailLayout` |

## What it changes in your project

The add-on only adds to your project. It never rewrites files you've written
yourself.

| File | Change |
|------|--------|
| `package.json` | Adds `@sveltestyle/library` as a dependency. |
| `src/routes/+layout.svelte` | Adds `import '@sveltestyle/library/css'` (and `$lib/theme.css` after it, when chosen). When a layout is chosen, imports `$lib/Shell.svelte` and wraps the existing `{@render children()}` in `<Shell>`. Anything else in the file, such as the favicon or `<svelte:head>`, is left alone. |
| `src/lib/Shell.svelte` | *(layout ≠ `none`)* The app shell for the layout you picked. It's your file now, so edit it freely. |
| `src/lib/nav.js` | *(layout ≠ `none`)* The navigation model: brand and menu sections. |
| `src/lib/theme.css` | *(theme = `starter`)* Every design token with its default value. |
| `src/routes/+page.svelte` | *(demo = `yes`)* A demo dashboard: cards, a sortable table, form controls, a modal, alerts, badges and a progress bar. |
| `AGENTS.md` | *(aiDocs = `yes`)* A brief that teaches AI assistants the library's real API. |
| `CLAUDE.md` | *(aiDocs = `yes`)* Created with `@AGENTS.md`. If you already have a `CLAUDE.md`, the import line is appended to it instead. |

Running the add-on twice is safe. It won't wrap the layout in a second
`<Shell>` or add the `CLAUDE.md` import twice.

If your root layout doesn't contain a recognisable `{@render children()}` tag,
the CSS imports are still added, but the add-on won't guess where the shell
goes. Add `<Shell>{@render children()}</Shell>` yourself.

### Editing the navigation

`src/lib/nav.js` is plain data:

```js
export const brand = { icon: 'bakery_dining', label: 'My App', href: '/' };

export const sections = [
  {
    label: 'Main',
    items: [
      { id: '/', label: 'Dashboard', icon: 'dashboard', href: '/' },
      { id: '/items', label: 'Items', icon: 'inventory_2', href: '/items', badge: 3 }
    ]
  }
];
```

Each item is `{ id, label, icon?, href?, badge?, children? }`. The shell sets
`active` to the current pathname, so using the route path as the `id`
highlights the right item automatically. `children` adds one level of
nesting: an expanding sub-menu in sidebars, a flyout in top bars. Icons are
[Material Symbols](https://fonts.google.com/icons) names.

### Theming

The library's CSS only *reads* design tokens through `var()`. Changing a value
in `src/lib/theme.css` therefore restyles the whole app. Delete a line to fall
back to the library default. The file has the same shape as a Theme Builder
export, so you can replace it with a generated one.

`theme.css` must load **after** `@sveltestyle/library/css`. The add-on sets up
that order, so keep it if you move the imports.

Light/dark mode is handled by the library's `theme` store, which the shell
initialises. To avoid a flash of the wrong theme on first paint, also set
`data-theme` in `src/app.html` before the page renders.

## Developing this add-on

```text
src/index.ts         the add-on: options + what it writes
src/sv-utils.ts      re-exports @sveltejs/sv-utils as a separate entry point
templates/           files copied into the user's project
AGENTS.md            AI-assistant brief, shipped as-is to the user's project
scripts/             maintenance scripts
```

Build the add-on and try it in a throwaway project:

```bash
npm install
```

```bash
npm run demo-create   # scaffold a minimal SvelteKit app in ./demo
```

```bash
npm run demo-add      # build, then run this add-on against ./demo (interactive)
```

```bash
npm run demo-add:ci   # same, with every option preset
```

Other scripts:

| Script | Purpose |
|--------|---------|
| `npm run build` | Bundle `src/` into `dist/` with tsdown. |
| `npm run check` | Type-check the add-on and scripts with `tsc`. |
| `npm run check:brief` | Check that `AGENTS.md` mentions every library export and that its version stamp matches the library version the add-on installs. Pass the library path as an argument. |

### Keeping things in step with the library

When the library's API or version changes:

1. Update `LIB_VERSION` in `src/index.ts`.
2. Update the version stamp and any changed API in `AGENTS.md`.
3. Run `npm run check:brief -- ../library` to catch drift.
4. Check the `templates/` still use the current API.

### Publishing

Publishing to npm is done by the GitHub Actions workflow
(`.github/workflows/publish.yml`), which runs whenever a GitHub release is created.

## License

MIT
