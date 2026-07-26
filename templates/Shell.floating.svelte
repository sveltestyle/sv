<script>
  // App shell — rendered by src/routes/+layout.svelte.
  import { page } from '$app/state';
  import {
    FloatingTopLayout,
    FloatingLeftLayout,
    SidebarProfile,
    ThemeToggle,
    theme
  } from '@sveltestyle/library';
  import { brand, sections } from '$lib/nav.js';

  let { children } = $props();

  // Restores the stored (or OS) preference. app.html should also set
  // data-theme before first paint to avoid a flash.
  $effect(() => {
    theme.init();
  });

  let sideMenu = $derived({ active: page.url.pathname, sections });
</script>

<!-- nl-app supplies the 100vh box the nestable layouts fill. -->
<div class="nl-app">
  <FloatingTopLayout menu={{ brand }}>
    {#snippet actions()}
      <ThemeToggle />
    {/snippet}

    <FloatingLeftLayout menu={sideMenu}>
      {#snippet footer()}
        <SidebarProfile name="Jane Doe" role="Administrator" initials="JD" />
      {/snippet}

      {@render children?.()}
    </FloatingLeftLayout>
  </FloatingTopLayout>
</div>

<style>
  /* Both floating layouts wrap content in .nlf-content, which carries full
     card chrome and padding. Nested, that doubles up — strip the outer one
     and let the inner layout supply it. */
  :global(.nlf-content:has(> .nl)) {
    background: none;
    border: none;
    border-radius: 0;
    box-shadow: none;
    overflow: visible;
  }
  :global(.nlf-content > .nlf-pad) {
    padding: 0;
    background: none;
  }
</style>
