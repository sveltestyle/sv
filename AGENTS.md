# Svelte Style  — instructions for AI assistants

This project uses **`@sveltestyle/library`** (v1.0.0), a Svelte 5 component
library with a bundled CSS design system. Follow this file when generating or
editing code. Everything below is verified against the published package.

---

## Setup

```js
// Import the CSS exactly ONCE, in the root +layout.svelte. All component
// styling comes from this. Without it the app renders unstyled.
import '@sveltestyle/library/css';
```

Fonts (Inter + Material Symbols) are pulled from the Google Fonts CDN by the
library's own CSS. **Do not add a font `<link>`** and do not self-host — v1.0.7+
handles this. Icons are Material Symbols ligatures:

```svelte
<span class="material-symbols-outlined">dashboard</span>
```

To run offline, import `@sveltestyle/library/css/no-fonts` instead, bundle Inter
and Material Symbols yourself (e.g. Fontsource), and set `--font-sans` and
`--font-icons` to the names of your copies.

Optional custom theme — load *after* the library CSS, overrides the tokens:

```js
import '@sveltestyle/library/css';
import '$lib/theme.css';
```

---

## Svelte 5 runes only

```svelte
<script>
  let { title, count = 0, children } = $props();   // NOT export let
  let doubled = $derived(count * 2);               // NOT $:
  let name = $state('');
  $effect(() => { console.log(name); });
</script>
{@render children?.()}                             <!-- NOT <slot /> -->
```

Events are callback props (`onclick`, not `on:click`). Snippets replace slots:
`{#snippet footer()}...{/snippet}`. `bind:` works on `$bindable` props.

---

## Imports

Everything comes from the package root:

```js
import { Button, Card, Table, theme } from '@sveltestyle/library';
```

---

## Components

### Button
`variant`: primary (default) | secondary | ghost | danger | danger-outline ·
`size`: sm | md | lg · `full` · `icon` · `disabled` · `loading` · `href` (renders `<a>`)
Extra props are spread onto the element, so `type="submit"` works.

```svelte
<Button variant="primary" onclick={save}>
  <span class="material-symbols-outlined">add</span>
  New item
</Button>
<Button variant="ghost" icon aria-label="Delete"><span class="material-symbols-outlined">delete</span></Button>
```

### Card
`variant`: default | flat | raised | interactive | selected | subtle | info | success | warning | error ·
`padding`: sm | md | lg | none · `title` · `subtitle` ·
snippets: `header`, `actions`, `footer`

```svelte
<Card padding="none">
  {#snippet header()}
    <div><h3 class="card-title">Users</h3><p class="card-subtitle">24 total</p></div>
  {/snippet}
  {#snippet actions()}<Button size="sm">Add</Button>{/snippet}
  <!-- body -->
  {#snippet footer()}<Button variant="primary">Save</Button>{/snippet}
</Card>
```
Use `padding="none"` when the body is a `Table`.

### Table
`columns` `rows` `sortable` `striped` `compact` `emptyText` `rowKey` `rowClass(row)` ·
`expanded` ($bindable, keys) · `onexpand(row, key)` · snippets `cell(row, col)`, `empty`,
`detail(row)` (makes rows expandable; set `rowKey` when rows are refetched).
Column: `{ key, label, sortable?, align?, width? }`. Sorting is client-side and
non-destructive. `sortable` on the table enables it everywhere — set
`sortable: false` per column to opt out (**always do this for action columns**).
The `cell` snippet renders for *every* cell, so branch on `col.key` and fall
through to `{row[col.key]}`.

```svelte
<Table columns={cols} rows={rows} sortable striped emptyText="Nothing here">
  {#snippet cell(row, col)}
    {#if col.key === 'status'}<Badge variant="success" dot>{row.status}</Badge>
    {:else}{row[col.key]}{/if}
  {/snippet}
</Table>
```

### Modal
`open` ($bindable) · `size`: sm | md | lg | xl | full · `drawer` · `closeOnBackdrop` ·
`title` · `subtitle` · `onclose` · snippets `header`, `footer`. Closes on Escape.

```svelte
<Modal bind:open={show} title="Edit" size="lg">
  <Field label="Name"><Input bind:value={name} /></Field>
  {#snippet footer()}
    <Button variant="secondary" onclick={() => show = false}>Cancel</Button>
    <Button variant="primary" onclick={save}>Save</Button>
  {/snippet}
</Modal>
```

### ConfirmDialog
`open` ($bindable) · `variant`: danger | warning | info · `title` · `message` ·
`confirmLabel` · `cancelLabel` · `onconfirm` · `oncancel`

### Dropdown
`items` · `align`: start | end · `label` · `disabled` · snippets `trigger(open)`, `menu(close)`.
Item: `{ label, icon?, onclick?, href?, danger?, disabled?, divider? }`.

```svelte
<Dropdown items={actions} align="end">
  {#snippet trigger()}<span class="material-symbols-outlined">more_horiz</span>{/snippet}
</Dropdown>
```

### Badge / Alert
`Badge` — `variant`: default | primary | success | warning | error | info · `dot`
`Alert` — `variant`: info | success | warning | error · `title`

### Chip / EmptyState
`Chip` — a label, tag or active filter: `icon` `href` `mono` `onremove` `removeLabel`
`EmptyState` — in place of content: `title` `description` `icon` `loading` `compact` ·
`variant`: default | error · children = actions

```svelte
{#if loading}<EmptyState loading title="Loading orders…" />
{:else if error}<EmptyState variant="error" title="Could not load orders" description={error} />
{:else if !orders.length}<EmptyState icon="inbox" title="No orders yet" />{/if}
```

### Accordion / AccordionItem
`Accordion` — `variant`: default | separated | minimal | flush · `multiple`
`AccordionItem` — `title` · `subtitle` · `icon` · `badge` · `initialOpen`
Use `variant="flush"` inside a `Card padding="none"`.

### Collapsible
`open` ($bindable) · `title` · `disabled` · snippet `trigger(open)`

### Progress / Spinner / Divider / Tooltip / Pagination
`Progress` — `value` `max` `indeterminate` · `variant`: primary | success | warning | error · `size`: sm|md|lg · `showLabel`
`Spinner` — `size` (e.g. `'1.5rem'`) · `label`
`Divider` — `vertical` `strong` `label`
`Tooltip` — `text` · `position`: top | bottom | left | right — wraps any element
`Pagination` — `page` ($bindable) · `total` (page count) · `siblings` · `onchange`

### Calendar / DatePicker
`Calendar` — `value` ($bindable, `Date|null`) · `onselect`
`DatePicker` — `value` ($bindable, `Date|null`) · `placeholder` · `disabled` · `format`

### ThemeToggle / Chevron
`ThemeToggle` — no props; flips light/dark and persists.
`Chevron` — decorative directional icon.

---

## Forms

`Field` wraps any control: `label` `required` `optional` `hint` `error`.

| Component | Key props (all values are `$bindable`) |
|---|---|
| `Input` | `value` `type` `placeholder` `iconLeft` `iconRight` `size` `error` `success` `readonly` `disabled` |
| `SearchInput` | `value` `placeholder` `size` `disabled` — filter box with a clear button |
| `Textarea` | `value` `rows` `resize`: none/vertical/horizontal/both `error` `success` |
| `Select` | `value` — put `<option>`s in the default slot |
| `Toggle` | `checked` `label` |
| `Checkbox` | `checked` `indeterminate` `label` |
| `Radio` | `group` `value` `label` |
| `RadioGroup` | `value` `options` (`[{value,label,disabled?}]` or `string[]`) `name` `inline` |
| `MaskedInput` | `value` (raw) `mask` `showMask` `maskChar` — mask tokens: `9` digit, `A` letter, `*` alphanumeric |

```svelte
<div class="form-row form-row-2">
  <Field label="Email" required error={emailError}>
    <Input bind:value={email} type="email" iconLeft="mail" error={!!emailError} />
  </Field>
  <Field label="Role"><Select bind:value={role}><option>Editor</option></Select></Field>
</div>
<div class="form-actions">
  <Button variant="ghost" type="button">Cancel</Button>
  <Button variant="primary" type="submit">Save</Button>
</div>
```

**Note:** `Toggle` and `Checkbox` both render `input[type=checkbox]`; the wrapper
class (`.toggle` vs `.checkbox`) distinguishes them.

---

## Layouts

**Use the `nl-*` family.** These are fully styled and designed to nest:

| Component | Shape |
|---|---|
| `TopBarLayout` | top bar + content |
| `LeftBarLayout` / `RightBarLayout` | sidebar + content |
| `BottomBarLayout` | content + bottom bar |
| `IconRailLayout` | narrow icon rail + content |
| `FloatingTopLayout` | floating top card + content |
| `FloatingLeftLayout` | floating sidebar card + content |
| `FloatingDockLayout` | content + floating bottom dock |

⚠️ **Do NOT use `AppShell`, `BarLayout`, `HybridLayout` or `SidebarLayout`.**
They render `lyt-*` class names for which the package ships **no CSS**, so they
appear completely unstyled. This is a known gap as of 1.0.7.

`TopBar`, `SideBar`, `Shell`, `NavItem` and `SidebarProfile` are lower-level
building blocks used by the layouts.

### Menu contract

Every layout takes a plain-data `menu` — never markup:

```js
{
  brand:  { icon: 'bakery_dining', label: 'My App', href: '/' },
  active: '/orders',                       // matched against item `id`
  sections: [
    { label: 'Sales', items: [
      { id: '/orders', label: 'Orders', icon: 'receipt_long', href: '/orders', badge: 8 },
      { id: 'cfg', label: 'Config', icon: 'tune', children: [    // one level of nesting
        { id: '/settings', label: 'Settings', icon: 'settings', href: '/settings' }
      ]}
    ]}
  ]
}
```
`brand` also takes `image` (instead of `icon`) and, in sidebars, a `caption`.
`LeftBarLayout` / `RightBarLayout` also take `collapsible`, `collapsed` ($bindable)
and an `itemAction(item)` snippet, and items there may set `open: true` (start
expanded) or `split: true` (with `href`: a link that also has children).
Sidebars auto-expand a parent whose child is active. Top bars render `children`
as a flyout. Use the route path as `id` and drive `active` from the URL.

### Composition

Wrap the outermost layout in `.nl-app` (supplies the `100vh` box):

```svelte
<div class="nl-app">
  <FloatingTopLayout menu={topMenu}>
    {#snippet actions()}<ThemeToggle />{/snippet}
    <FloatingLeftLayout menu={sideMenu}>
      {#snippet footer()}<SidebarProfile name="Jane" role="Admin" initials="JD" />{/snippet}
      {@render children?.()}
    </FloatingLeftLayout>
  </FloatingTopLayout>
</div>
```

⚠️ Nesting two **floating** layouts doubles the card chrome and padding, because
both wrap content in `.nlf-content`. Add this once, globally:

```css
.nlf-content:has(> .nl) {
  background: none; border: none; border-radius: 0;
  box-shadow: none; overflow: visible;
}
.nlf-content > .nlf-pad { padding: 0; background: none; }
```

Snippets: `actions` (top bars), `footer` (sidebars).

---

## Theming

```js
import { theme } from '@sveltestyle/library';
theme.init();          // restore stored/OS preference — call once in root layout
theme.toggle();
theme.set('dark');
theme.current;         // 'light' | 'dark'
theme.isDark;
```

Dark mode is `data-theme="dark"` on `<html>`. To avoid a flash, set it in
`app.html` before first paint:

```html
<script>
  try {
    const s = localStorage.getItem('theme');
    const d = s ? s === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.setAttribute('data-theme', d ? 'dark' : 'light');
  } catch {}
</script>
```

---

## Page structure

```svelte
<div class="page-header">
  <div>
    <h1 class="page-title">Orders</h1>
    <p class="page-subtitle">24 open</p>
  </div>
  <div class="page-header-actions"><Button variant="primary">New</Button></div>
</div>
```
Layouts pad page content automatically — do not add your own outer padding.

---

## CSS tokens

Never use raw hex or px in inline styles; always use tokens.

**Colors** — `--color-bg` `--color-bg-subtle` `--color-surface` `--color-border`
`--color-border-strong` `--color-text` `--color-text-muted` `--color-text-subtle`
`--color-text-inverse` `--color-primary` `--color-primary-hover`
`--color-success` `--color-warning` `--color-error` `--color-info` (each with a
matching `-bg`), `--color-slate-50` … `--color-slate-900`

**Spacing** — `--space-1` (4px) `-2` `-3` `-4` `-6` `-8` `-12` `-16`
**Type** — `--font-sans` `--font-mono`; `--text-xs` … `--text-3xl`;
`--font-normal|medium|semibold|bold`; `--leading-tight|normal|relaxed`
**Other** — `--radius-sm|md|lg|full`, `--shadow-sm|md|lg|xl`,
`--duration-fast|normal`, `--ease-default`

## Utility classes

`stack` `stack-sm` `stack-lg` (flex column) · `cluster` `cluster-lg` (flex row wrap) ·
`grid grid-1..4` `grid-auto` · `gap-sm|md|lg|xl` ·
`flex` `flex-col` `items-center` `justify-between` `justify-end` `flex-1` `min-w-0` ·
`text-muted` `text-subtle` `text-sm` `text-xs` `text-lg` `text-bold` `text-medium`
`text-center` `text-right` · `form-row` `form-row-2` `form-row-3` `form-actions` ·
`card-title` `card-subtitle` `card-header-actions` · `table-wrapper` `table` ·
`page-header` `page-title` `page-subtitle` `page-header-actions` · `nl-app`

---

## Don't

```svelte
❌ export let x;            ✅ let { x } = $props()
❌ $: y = x * 2;            ✅ let y = $derived(x * 2)
❌ <slot />                 ✅ {@render children?.()}
❌ <Button on:click={f}>    ✅ <Button onclick={f}>
❌ <div class="flex p-6 bg-white rounded shadow">   (no Tailwind)
❌ <div style="color:#334155;margin:16px">
✅ <div style="color:var(--color-text);margin:var(--space-4)">
❌ <AppShell> / <SidebarLayout>   (ship no CSS — unstyled)
❌ a font <link> in app.html      (the library loads fonts itself)
```
