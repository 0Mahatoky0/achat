<script setup lang="ts">
import { ref, watch } from 'vue';
import Card from 'primevue/card';
import Message from 'primevue/message';
import { dashboardApi } from '../api/dashboard.api';
import type { DashboardSummary } from '../types/mock.models';
import type { UserRole } from '@/shared/types/common.types';
import { useAchatAction } from '../composables/useAchatAction';

const props = defineProps<{
  role: UserRole;
  userId: number;
}>();
const { loading, error, run } = useAchatAction();
const summary = ref<DashboardSummary>();

async function load(): Promise<void> {
  summary.value = await run(() => dashboardApi.getSummary(props.role, props.userId));
}

watch(() => [props.role, props.userId], load, { immediate: true });
</script>

<template>
  <section class="page">
    <header class="page-heading">
      <div>
        <h1>Tableau de bord</h1>
        <p>Les indicateurs et tâches sont filtrés selon le rôle aperçu.</p>
      </div>
    </header>

    <Message v-if="error" severity="error" :closable="false">{{ error }}</Message>
    <Message v-else-if="loading && !summary" severity="info" :closable="false">Chargement des données…</Message>

    <template v-if="summary">
      <div class="metrics">
        <Card>
          <template #title>Demandes en cours</template>
          <template #content><strong class="metric">{{ summary.demandesEnCours }}</strong></template>
        </Card>
        <Card>
          <template #title>Offres à traiter</template>
          <template #content><strong class="metric">{{ summary.proformasATraiter }}</strong></template>
        </Card>
        <Card>
          <template #title>Commandes ouvertes</template>
          <template #content><strong class="metric">{{ summary.commandesEnCours }}</strong></template>
        </Card>
        <Card>
          <template #title>Factures bloquées</template>
          <template #content><strong class="metric">{{ summary.facturesBloquees }}</strong></template>
        </Card>
      </div>

      <Card>
        <template #title>À traiter</template>
        <template #content>
          <ul v-if="summary.taches.length" class="task-list">
            <li v-for="task in summary.taches" :key="`${task.page}-${task.entityId}-${task.titre}`">
              <div><strong>{{ task.titre }}</strong><p>{{ task.description }}</p></div>
              <span class="task-section">{{ task.page }}</span>
            </li>
          </ul>
          <p v-else class="muted">Aucune tâche urgente pour ce rôle.</p>
        </template>
      </Card>
    </template>
  </section>
</template>

<style scoped>
.page { display: grid; gap: 1rem; }
.page-heading { align-items: center; display: flex; justify-content: space-between; }
h1 { font-size: 1.4rem; margin: 0; }
.page-heading p, .muted, .task-list p { color: var(--p-text-muted-color); margin: 0.3rem 0 0; }
.metrics { display: grid; gap: 1rem; grid-template-columns: repeat(4, minmax(0, 1fr)); }
.metric { font-size: 1.8rem; }
.task-list { list-style: none; margin: 0; padding: 0; }
.task-list li { align-items: center; border-top: 1px solid var(--p-content-border-color); display: flex; justify-content: space-between; padding: 0.8rem 0; }
.task-section { color: var(--p-text-muted-color); font-size: 0.8rem; text-transform: capitalize; }
@media (max-width: 900px) { .metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 520px) { .metrics { grid-template-columns: 1fr; } }
</style>
