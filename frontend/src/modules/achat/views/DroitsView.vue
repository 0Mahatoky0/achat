<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Message from 'primevue/message';
import Tag from 'primevue/tag';
import type { UserRole } from '@/shared/types/common.types';
import { auditApi, notificationsApi } from '../api/transverse.api';
import { ACHAT_PAGES, ACHAT_ROLE_PROFILES } from '../navigation';
import type { AuditLogAchatResponse, NotificationAchatResponse } from '../types/audit.types';
import { useAchatAction } from '../composables/useAchatAction';
import { formatDateTimeIso } from '@/shared/utils/formatters';

const props = defineProps<{ role: UserRole; userId: number }>();
const { loading, error, run } = useAchatAction();
const logs = ref<AuditLogAchatResponse[]>([]);
const notifications = ref<NotificationAchatResponse[]>([]);
const currentProfile = computed(() => ACHAT_ROLE_PROFILES[props.role]);
const roles = Object.entries(ACHAT_ROLE_PROFILES) as Array<[UserRole, (typeof ACHAT_ROLE_PROFILES)[UserRole]]>;

async function load(): Promise<void> {
  const [auditLogs, userNotifications] = await Promise.all([
    run(() => auditApi.listerLogs()),
    run(() => notificationsApi.listerUtilisateur(props.userId))
  ]);
  if (auditLogs) logs.value = auditLogs;
  if (userNotifications) notifications.value = userNotifications;
}

async function markRead(notification: NotificationAchatResponse): Promise<void> {
  await run(() => notificationsApi.marquerLue(notification.id, props.userId));
  if (!error.value) await load();
}

onMounted(load);
</script>

<template>
  <section class="page">
    <header class="page-heading"><div><h1>Rôles, notifications et audit</h1><p>Référentiel de navigation et traces simulées de l’activité du module.</p></div></header>
    <Message v-if="error" severity="error" :closable="false">{{ error }}</Message>

    <section class="role-grid">
      <article v-for="[role, profile] in roles" :key="role" class="role-card" :class="{ active: props.role === role }">
        <div class="role-heading"><strong>{{ profile.label }}</strong><Tag v-if="props.role === role" value="Rôle aperçu" /></div>
        <ul><li v-for="task in profile.responsibilities" :key="task">{{ task }}</li></ul>
        <p class="page-access">Sections : {{ ACHAT_PAGES.filter((page) => page.visibleFor.includes(role)).map((page) => page.label).join(', ') }}</p>
      </article>
    </section>
    <Message severity="warn" :closable="false">L’aperçu des rôles n’est pas une autorisation. Le contrôle d’accès réel doit être appliqué côté backend.</Message>

    <section class="panel">
      <div class="section-heading"><h2>Notifications</h2><span>{{ notifications.filter((item) => !item.lue).length }} non lue(s)</span></div>
      <ul class="notification-list">
        <li v-for="notification in notifications" :key="notification.id" :class="{ unread: !notification.lue }">
          <div><strong>{{ notification.evenement }}</strong><p>{{ notification.message }}</p><small>{{ formatDateTimeIso(notification.dateCreation) }}</small></div>
          <Button v-if="!notification.lue" label="Marquer lue" size="small" text :loading="loading" @click="markRead(notification)" />
          <Tag v-else value="Lue" severity="secondary" />
        </li>
        <li v-if="!notifications.length" class="muted">Aucune notification.</li>
      </ul>
    </section>

    <section class="panel">
      <div class="section-heading"><h2>Journal d’audit</h2><span>Visible en aperçu pour {{ currentProfile.label }}</span></div>
      <DataTable :value="logs" :loading="loading" data-key="id" striped-rows responsive-layout="scroll">
        <Column field="horodatage" header="Date" />
        <Column field="acteurNom" header="Acteur" />
        <Column field="acteurRole" header="Rôle" />
        <Column field="action" header="Action" />
        <Column header="Document"><template #body="{ data }">{{ data.typeDocumentOrigine }} #{{ data.documentOrigineId }}</template></Column>
        <Column field="detailsJson" header="Détails" />
      </DataTable>
    </section>
  </section>
</template>

<style scoped>
.page { display: grid; gap: 1rem; }
.page-heading h1 { font-size: 1.4rem; margin: 0; }
.page-heading p, .muted { color: var(--p-text-muted-color); margin: 0.3rem 0 0; }
.role-grid { display: grid; gap: 0.75rem; grid-template-columns: repeat(3, minmax(0, 1fr)); }
.role-card, .panel { background: var(--p-content-background); border: 1px solid var(--p-content-border-color); border-radius: 0.65rem; padding: 1rem; }
.role-card.active { border-color: var(--p-primary-color); box-shadow: 0 0 0 1px var(--p-primary-color); }
.role-heading, .section-heading { align-items: center; display: flex; gap: 0.5rem; justify-content: space-between; }
.role-card ul { color: var(--p-text-muted-color); font-size: 0.85rem; padding-left: 1.1rem; }
.page-access { color: var(--p-text-muted-color); font-size: 0.75rem; }
.panel { display: grid; gap: 0.75rem; }
.panel h2 { font-size: 1rem; margin: 0; }
.notification-list { list-style: none; margin: 0; padding: 0; }
.notification-list li { align-items: center; border-top: 1px solid var(--p-content-border-color); display: flex; gap: 1rem; justify-content: space-between; padding: 0.7rem 0; }
.notification-list li.unread { background: var(--p-primary-50); }
.notification-list p { margin: 0.2rem 0; }
.notification-list small { color: var(--p-text-muted-color); }
@media (max-width: 900px) { .role-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 600px) { .role-grid { grid-template-columns: 1fr; } }
</style>
