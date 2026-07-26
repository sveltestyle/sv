import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineAddon, defineAddonOptions } from 'sv';
import { transforms } from './sv-utils.js';

/** Library version this add-on wires up. Kept in step with AGENTS.md. */
const LIB = '@sveltestyle/library';
const LIB_VERSION = '^1.0.7';

/** Read a file that ships inside this package (see `files` in package.json). */
const shipped = (rel: string): string =>
	fs.readFileSync(path.resolve(fileURLToPath(new URL('../', import.meta.url)), rel), 'utf8');

const options = defineAddonOptions()
	.add('layout', {
		question: 'Which app shell would you like?',
		type: 'select',
		options: [
			{ value: 'floating', label: 'Floating — top card + floating sidebar' },
			{ value: 'bar', label: 'Bar — classic top bar + sidebar' },
			{ value: 'rail', label: 'Icon rail — narrow icon sidebar' },
			{ value: 'none', label: 'None — just wire up the library' }
		],
		default: 'floating'
	})
	.add('theme', {
		question: 'Add a theme file you can customise?',
		type: 'select',
		options: [
			{ value: 'starter', label: 'Yes — write src/lib/theme.css with the tokens' },
			{ value: 'default', label: 'No — use the default theme' }
		],
		default: 'starter'
	})
	.add('demo', {
		question: 'Include a demo page showing the components?',
		type: 'boolean',
		default: true
	})
	.add('aiDocs', {
		question: 'Add AI assistant docs (AGENTS.md + CLAUDE.md)?',
		type: 'boolean',
		default: true
	})
	.build();

export default defineAddon({
	id: 'sveltestyle',
	shortDescription: 'Svelte 5 component library + CSS design system',
	homepage: 'https://sveltestyle.dev',
	options,

	setup: ({ isKit, unsupported }) => {
		if (!isKit) unsupported('Requires SvelteKit');
	},

	run: ({ directory, sv, options, language }) => {
		sv.dependency(LIB, LIB_VERSION);

		const routes = directory.kitRoutes;
		const lib = directory.lib;
		const wantsShell = options.layout !== 'none';
		const wantsTheme = options.theme === 'starter';

		// ── Theme overlay ────────────────────────────────────────────────
		// Loaded after the library CSS so it overrides the tokens. Same shape
		// the Theme Builder exports, so it can be swapped wholesale.
		if (wantsTheme) {
			sv.file(`${lib}/theme.css`, transforms.text(() => shipped('templates/theme.css')));
		}

		// ── App shell ────────────────────────────────────────────────────
		// The shell is its own component, so we never have to rewrite the
		// user's +layout.svelte — we only add imports and wrap the children.
		if (wantsShell) {
			sv.file(`${lib}/nav.js`, transforms.text(() => shipped('templates/nav.js')));
			sv.file(`${lib}/Shell.svelte`, transforms.text(() => shipped(`templates/Shell.${options.layout}.svelte`)));
		}

		// ── Root layout ──────────────────────────────────────────────────
		// Purely additive: imports go in via AST, and the existing children
		// render tag is wrapped in place. A scaffolded favicon/<svelte:head>
		// survives untouched.
		sv.file(`${routes}/+layout.svelte`, (content) => {
			const seed =
				content.trim() ||
				`<script>\n\tlet { children } = $props();\n</script>\n\n{@render children()}\n`;

			const withImports = transforms.svelteScript({ language }, ({ ast, js }) => {
				// NOTE: these helpers PREPEND, so the emitted order is the
				// reverse of the call order. CSS order is load-bearing here —
				// theme.css only overrides the tokens if it comes AFTER the
				// library CSS — so add it first to have it land second.
				if (wantsShell) {
					js.imports.addDefault(ast.instance.content, { as: 'Shell', from: '$lib/Shell.svelte' });
				}
				if (wantsTheme) {
					js.imports.addEmpty(ast.instance.content, { from: '$lib/theme.css' });
				}
				js.imports.addEmpty(ast.instance.content, { from: `${LIB}/css` });
			})(seed);

			if (!wantsShell) return withImports;
			if (withImports.includes('<Shell>')) return withImports; // already applied

			const renderTag = /\{@render\s+children\??\.?\(\)\}/;
			if (!renderTag.test(withImports)) {
				// Unrecognised layout — imports are still added, but we won't
				// guess where the shell belongs.
				return withImports;
			}
			return withImports.replace(renderTag, (tag) => `<Shell>\n\t${tag}\n</Shell>`);
		});

		// ── Demo page ────────────────────────────────────────────────────
		if (options.demo) {
			sv.file(`${routes}/+page.svelte`, transforms.text(() => shipped('templates/demo-page.svelte')));
		}

		// ── AI assistant docs ────────────────────────────────────────────
		if (options.aiDocs) {
			sv.file('AGENTS.md', transforms.text(() => shipped('AGENTS.md')));

			// Claude Code reads CLAUDE.md, not AGENTS.md — `@AGENTS.md` is the
			// documented way to pull one into the other. Never clobber an
			// existing CLAUDE.md; append the import instead.
			sv.file('CLAUDE.md', (content) => {
				if (!content.trim()) return '@AGENTS.md\n';
				if (content.includes('@AGENTS.md')) return false; // already wired
				return `${content.trimEnd()}\n\n@AGENTS.md\n`;
			});
		}
	}
});
