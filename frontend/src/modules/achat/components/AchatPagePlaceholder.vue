<script setup lang="ts">
import type { AchatPageArea } from '../navigation';

defineProps<{
  title: string;
  description: string;
  areas: readonly AchatPageArea[];
}>();
</script>

<template>
  <section class="page-placeholder" aria-labelledby="page-title">
    <div class="page-heading">
      <div>
        <h1 id="page-title">{{ title }}</h1>
        <p>{{ description }}</p>
      </div>
      <span class="page-badge">Espace prêt à développer</span>
    </div>

    <div class="area-grid">
      <article v-for="area in areas" :key="area.title" class="area-card">
        <div class="area-card-heading">
          <h2>{{ area.title }}</h2>
          <span class="area-status">À construire</span>
        </div>
        <p>{{ area.description }}</p>
      </article>
    </div>
  </section>
</template>

<style scoped>
.page-heading {
  align-items: flex-start;
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  justify-content: space-between;
  margin-bottom: 1.25rem;
}

h1 {
  font-size: 1.4rem;
  font-weight: 650;
  line-height: 1.3;
  margin: 0;
}

.page-heading p,
.area-card p {
  color: var(--p-text-muted-color, #6b7385);
  margin: 0.4rem 0 0;
}

.page-badge,
.area-status {
  background: #eaefff;
  border-radius: 1rem;
  color: #2f55d4;
  font-size: 0.75rem;
  padding: 0.25rem 0.625rem;
  white-space: nowrap;
}

.area-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
}

.area-card {
  background: var(--p-surface-0, #fff);
  border: 1px solid var(--p-surface-200, #e3e6eb);
  border-radius: 0.625rem;
  min-height: 8.5rem;
  padding: 1rem;
}

.area-card-heading {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  justify-content: space-between;
}

.area-card h2 {
  font-size: 0.95rem;
  font-weight: 600;
  margin: 0;
}

.area-status {
  background: var(--p-surface-100, #f1f3f7);
  color: var(--p-text-muted-color, #6b7385);
  font-size: 0.6875rem;
}
</style>
