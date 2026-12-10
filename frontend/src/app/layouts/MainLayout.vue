<script setup lang="ts">
defineProps<{
  moduleName: string;
}>();
</script>

<template>
  <div class="erp-shell">
    <aside class="sidebar" aria-label="Navigation principale">
      <a class="brand" href="#main-content" aria-label="Mon ERP — aller au contenu principal">
        <span class="brand-mark" aria-hidden="true"></span>
        <span>Mon ERP</span>
      </a>

      <section class="sidebar-section" aria-labelledby="active-module-heading">
        <h2 id="active-module-heading" class="section-label">Module actif</h2>
        <nav class="module-menu" aria-label="Navigation du module">
          <slot name="sidebar" />
        </nav>
      </section>

      <section class="sidebar-section coming-soon" aria-labelledby="upcoming-modules-heading">
        <h2 id="upcoming-modules-heading" class="section-label">Prochainement</h2>
        <ul>
          <li><span>Stock</span><span class="soon-badge">Bientôt</span></li>
          <li><span>Ventes</span><span class="soon-badge">Bientôt</span></li>
          <li><span>Finance</span><span class="soon-badge">Bientôt</span></li>
          <li><span>Ressources humaines</span><span class="soon-badge">Bientôt</span></li>
        </ul>
      </section>
    </aside>

    <div class="main-column">
      <header class="topbar">
        <strong class="module-name">{{ moduleName }}</strong>
        <div class="topbar-actions">
          <slot name="toolbar" />
        </div>
      </header>

      <main id="main-content" class="main-content">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
.erp-shell {
  --erp-background: #f6f7f9;
  --erp-surface: #fff;
  --erp-line: #e3e6eb;
  --erp-text: #1d2330;
  --erp-muted: #6b7385;
  --erp-accent: #2f55d4;
  --erp-accent-soft: #eaefff;
  background: var(--erp-background);
  color: var(--erp-text);
  display: grid;
  grid-template-columns: 15rem minmax(0, 1fr);
  min-height: 100vh;
}

.sidebar {
  align-self: start;
  background: var(--erp-surface);
  border-right: 1px solid var(--erp-line);
  min-height: 100vh;
  padding: 1rem 0.75rem;
  position: sticky;
  top: 0;
}

.brand {
  align-items: center;
  color: var(--erp-text);
  display: flex;
  font-size: 1rem;
  font-weight: 700;
  gap: 0.6rem;
  padding: 0.25rem 0.625rem 0.875rem;
  text-decoration: none;
}

.brand-mark {
  background: var(--erp-accent);
  border-radius: 0.375rem;
  height: 1.5rem;
  width: 1.5rem;
}

.sidebar-section {
  margin-top: 0.5rem;
}

.section-label {
  color: var(--erp-muted);
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  margin: 0;
  padding: 0.875rem 0.625rem 0.375rem;
  text-transform: uppercase;
}

.module-menu {
  display: grid;
  gap: 0.125rem;
}

.coming-soon ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.coming-soon li {
  align-items: center;
  color: var(--erp-muted);
  display: flex;
  font-size: 0.875rem;
  justify-content: space-between;
  padding: 0.4rem 0.625rem;
}

.soon-badge {
  background: #eceff5;
  border-radius: 1rem;
  color: #596276;
  font-size: 0.6875rem;
  padding: 0.0625rem 0.4rem;
}

.main-column {
  min-width: 0;
}

.topbar {
  align-items: center;
  background: var(--erp-surface);
  border-bottom: 1px solid var(--erp-line);
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  justify-content: space-between;
  min-height: 3.75rem;
  padding: 0.625rem 1.5rem;
}

.module-name {
  font-size: 0.95rem;
}

.topbar-actions {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.topbar-actions :slotted(select) {
  background: var(--erp-surface);
  border: 1px solid var(--erp-line);
  border-radius: 0.375rem;
  color: var(--erp-text);
  font: inherit;
  max-width: 15rem;
  padding: 0.4rem 0.625rem;
}

.main-content {
  margin: 0 auto;
  max-width: 90rem;
  padding: 1.5rem;
  width: 100%;
}

@media (prefers-color-scheme: dark) {
  .erp-shell {
    --erp-background: #13161c;
    --erp-surface: #1b1f27;
    --erp-line: #2b313d;
    --erp-text: #e8ebf1;
    --erp-muted: #98a1b3;
    --erp-accent: #7c9bff;
    --erp-accent-soft: #222c4d;
  }

  .soon-badge {
    background: #262c38;
    color: #b6c0d6;
  }
}

@media (max-width: 760px) {
  .erp-shell {
    grid-template-columns: minmax(0, 1fr);
  }

  .sidebar {
    min-height: 0;
    padding-bottom: 0.625rem;
    position: static;
  }

  .coming-soon {
    display: none;
  }

  .module-menu {
    display: flex;
    overflow-x: auto;
  }

  .main-content {
    padding: 1rem;
  }
}
</style>
