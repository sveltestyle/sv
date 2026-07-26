<script>
  // App shell — rendered by src/routes/+layout.svelte.
  import { page } from '$app/state';
  import { IconRailLayout, ThemeToggle, theme } from '@sveltestyle/library';
  import { brand, sections } from '$lib/nav.js';

  let { children } = $props();

  // Restores the stored (or OS) preference. app.html should also set
  // data-theme before first paint to avoid a flash.
  $effect(() => {
    theme.init();
  });

  // The rail shows icons only — labels become hover tooltips.
  let menu = $derived({ brand, active: page.url.pathname, sections });
</script>

<!-- nl-app supplies the 100vh box the nestable layouts fill. -->
<div class="nl-app">
  <IconRailLayout {menu}>
    {#snippet footer()}
      <ThemeToggle />
    {/snippet}

    {@render children?.()}
  </IconRailLayout>
</div>
