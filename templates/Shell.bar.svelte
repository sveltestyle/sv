<script>
  // App shell — rendered by src/routes/+layout.svelte.
  import { page } from '$app/state';
  import {
    TopBarLayout,
    LeftBarLayout,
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
  <TopBarLayout menu={{ brand }}>
    {#snippet actions()}
      <ThemeToggle />
    {/snippet}

    <LeftBarLayout menu={sideMenu}>
      {#snippet footer()}
        <SidebarProfile name="Jane Doe" role="Administrator" initials="JD" />
      {/snippet}

      {@render children?.()}
    </LeftBarLayout>
  </TopBarLayout>
</div>
