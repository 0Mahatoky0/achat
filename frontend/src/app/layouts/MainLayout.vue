<template>
  <div class="app-shell">
    <header class="app-header">
      <a class="brand" href="#main-content" aria-label="ERP — accueil">ERP</a>

      <nav class="module-navigation" aria-label="Modules métier">
        <a href="#module-achat" aria-current="page">Achat</a>
        <span aria-disabled="true">Vente</span>
        <span aria-disabled="true">Stock</span>
        <span aria-disabled="true">Ressources humaines</span>
      </nav>
    </header>

    <main id="main-content" class="main-content">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
}

.app-header {
  align-items: center;
  background: var(--p-surface-0, #fff);
  border-bottom: 1px solid var(--p-surface-200, #e5e7eb);
  display: flex;
  gap: 2rem;
  min-height: 4rem;
  padding: 0 2rem;
}

.brand {
  color: var(--p-primary-color, #2563eb);
  font-size: 1.25rem;
  font-weight: 700;
}

.module-navigation {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 1.25rem;
}

.module-navigation a,
.module-navigation span {
  color: var(--p-text-color, #374151);
  font-size: 0.9rem;
}

.module-navigation a[aria-current='page'] {
  color: var(--p-primary-color, #2563eb);
  font-weight: 600;
}

.module-navigation span[aria-disabled='true'] {
  color: var(--p-text-muted-color, #9ca3af);
}

.main-content {
  margin: 0 auto;
  max-width: 80rem;
  padding: 2rem;
}

@media (max-width: 640px) {
  .app-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 0.75rem;
    padding: 1rem;
  }

  .main-content {
    padding: 1.25rem;
  }
}
</style>
