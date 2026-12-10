<script setup lang="ts">
import { computed, defineAsyncComponent, ref, watch, type Component } from 'vue';
import Button from 'primevue/button';
import Message from 'primevue/message';
import Popover from 'primevue/popover';
import Select from 'primevue/select';
import MainLayout from '@/app/layouts/MainLayout.vue';
import type { UserRole } from '@/shared/types/common.types';
import { notificationsApi } from '../api/transverse.api';
import { ACHAT_PAGES, ACHAT_ROLE_PROFILES, type AchatMenuId } from '../navigation';
import type { NotificationAchatResponse } from '../types/audit.types';
import { useAchatAction } from '../composables/useAchatAction';
const selectedRole = ref<UserRole>('DEMANDEUR');
const selectedPageId = ref<AchatMenuId>('dashboard');
const navigationDaId = ref<number>();
const navigationBcId = ref<number>();
const notificationPopover = ref<InstanceType<typeof Popover> | null>(null);
const notifications = ref<NotificationAchatResponse[]>([]);
const { error: notificationError, run: runNotificationAction } = useAchatAction();
const currentUserId = computed(() => (selectedRole.value === 'DEMANDEUR' ? 1 : 2));
const unreadNotifications = computed(() => notifications.value.filter((item) => !item.lue).length);
const roleOptions = Object.entries(ACHAT_ROLE_PROFILES).map(([value, profile]) => ({
  label: profile.label,
  value
}));
const pageViews: Record<AchatMenuId, Component> = {
  dashboard: defineAsyncComponent(() => import('./DashboardView.vue')),
  demandes: defineAsyncComponent(() => import('./DemandesView.vue')),
  offres: defineAsyncComponent(() => import('./OffresView.vue')),
  commandes: defineAsyncComponent(() => import('./CommandesView.vue')),
  receptions: defineAsyncComponent(() => import('./ReceptionsView.vue')),
  factures: defineAsyncComponent(() => import('./FacturesView.vue')),
  reclamations: defineAsyncComponent(() => import('./ReclamationsView.vue')),
  droits: defineAsyncComponent(() => import('./DroitsView.vue'))
};

const availablePages = computed(() =>
  ACHAT_PAGES.filter((page) => page.visibleFor.includes(selectedRole.value))
);

const selectedPage = computed(
  () => availablePages.value.find((page) => page.id === selectedPageId.value) ?? availablePages.value[0]
);
const selectedView = computed(() => (selectedPage.value ? pageViews[selectedPage.value.id] : pageViews.dashboard));

const roleProfile = computed(() => ACHAT_ROLE_PROFILES[selectedRole.value]);

function openComparison(daId: number): void {
  navigationDaId.value = daId;
  navigationBcId.value = undefined;
  selectedPageId.value = 'offres';
}

function openDemande(daId: number): void {
  navigationDaId.value = daId;
  navigationBcId.value = undefined;
  selectedPageId.value = 'demandes';
}

function openReception(bcId: number): void {
  navigationDaId.value = undefined;
  navigationBcId.value = bcId;
  selectedPageId.value = 'receptions';
}

function openCommande(bcId: number): void {
  navigationDaId.value = undefined;
  navigationBcId.value = bcId;
  selectedPageId.value = 'commandes';
}

function openFacture(bcId: number): void {
  navigationDaId.value = undefined;
  navigationBcId.value = bcId;
  selectedPageId.value = 'factures';
}

function openReclamation(bcId: number): void {
  navigationDaId.value = undefined;
  navigationBcId.value = bcId;
  selectedPageId.value = 'reclamations';
}

async function loadNotifications(): Promise<void> {
  const result = await runNotificationAction(() =>
    notificationsApi.listerUtilisateur(currentUserId.value)
  );
  if (result) notifications.value = result;
}

function toggleNotifications(event: Event): void {
  notificationPopover.value?.toggle(event);
}

async function markNotificationRead(notification: NotificationAchatResponse): Promise<void> {
  const result = await runNotificationAction(() =>
    notificationsApi.marquerLue(notification.id, currentUserId.value)
  );
  if (result === undefined) return;
  await loadNotifications();
}

watch(availablePages, (pages) => {
  if (!pages.some((page) => page.id === selectedPageId.value)) {
    selectedPageId.value = 'dashboard';
  }
});
watch(selectedRole, loadNotifications, { immediate: true });

</script>

<template>
  <MainLayout module-name="Achat">
    <template #sidebar>
      <button
        v-for="page in availablePages"
        :key="page.id"
        class="menu-item"
        :class="{ active: selectedPageId === page.id }"
        :aria-current="selectedPageId === page.id ? 'page' : undefined"
        type="button"
        @click="selectedPageId = page.id; navigationDaId = undefined; navigationBcId = undefined"
      >
        <i :class="page.icon" aria-hidden="true"></i>
        <span>{{ page.label }}</span>
      </button>
    </template>

    <template #toolbar>
      <label class="role-preview-label" for="role-preview">Aperçu du rôle</label>
      <Select id="role-preview" v-model="selectedRole" :options="roleOptions" option-label="label" option-value="value" aria-label="Aperçu du rôle" />
      <Button
        icon="pi pi-bell"
        :badge="unreadNotifications ? String(unreadNotifications) : undefined"
        badge-severity="danger"
        severity="secondary"
        text
        aria-label="Notifications"
        @click="toggleNotifications"
      />
      <Popover ref="notificationPopover">
        <section class="notification-popover">
          <strong>Notifications</strong>
          <Message v-if="notificationError" severity="error" :closable="false">{{ notificationError }}</Message>
          <ul>
            <li v-for="notification in notifications" :key="notification.id">
              <div><strong>{{ notification.evenement }}</strong><p>{{ notification.message }}</p></div>
              <Button
                v-if="!notification.lue"
                icon="pi pi-check"
                text
                rounded
                size="small"
                :aria-label="`Marquer comme lue : ${notification.message}`"
                @click="markNotificationRead(notification)"
              />
            </li>
            <li v-if="!notifications.length" class="empty-notifications">Aucune notification.</li>
          </ul>
        </section>
      </Popover>
      <div class="user-badge" :aria-label="`Rôle affiché : ${roleProfile.label}`">
        {{ roleProfile.initials }}
      </div>
    </template>

    <div class="workspace">
      <aside class="role-summary" aria-label="Résumé du rôle sélectionné">
        <div class="role-summary-heading">
          <div>
            <strong>{{ roleProfile.label }}</strong>
            <p>Parcours disponibles dans le module Achat</p>
          </div>
          <span class="preview-notice">Aperçu uniquement</span>
        </div>
        <ul>
          <li v-for="responsibility in roleProfile.responsibilities" :key="responsibility">
            {{ responsibility }}
          </li>
        </ul>
      </aside>

      <component
        :is="selectedView"
        :role="selectedRole"
        :user-id="selectedRole === 'DEMANDEUR' ? 1 : 2"
        :initial-da-id="navigationDaId"
        :initial-bc-id="navigationBcId"
        @open-comparison="openComparison"
        @open-demande="openDemande"
        @open-commande="openCommande"
        @open-reception="openReception"
        @open-facture="openFacture"
        @open-reclamation="openReclamation"
      />
    </div>
  </MainLayout>
</template>

<style scoped>
.notification-popover { display: grid; gap: 0.75rem; max-width: min(28rem, 80vw); min-width: 20rem; }
.notification-popover ul { list-style: none; margin: 0; max-height: 22rem; overflow: auto; padding: 0; }
.notification-popover li { align-items: center; border-top: 1px solid var(--p-content-border-color); display: flex; gap: 0.5rem; justify-content: space-between; padding: 0.65rem 0; }
.notification-popover p { color: var(--p-text-muted-color); font-size: 0.8rem; margin: 0.2rem 0 0; }
.notification-popover .empty-notifications { color: var(--p-text-muted-color); }
.menu-item {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: 0.375rem;
  color: var(--erp-text, #1d2330);
  cursor: pointer;
  display: flex;
  font: inherit;
  gap: 0.625rem;
  min-height: 2.25rem;
  padding: 0.4rem 0.625rem;
  text-align: left;
  width: 100%;
}

.menu-item:hover {
  background: var(--erp-background, #f6f7f9);
}

.menu-item.active {
  background: var(--erp-accent-soft, #eaefff);
  color: var(--erp-accent, #2f55d4);
  font-weight: 600;
}

.menu-item i {
  font-size: 0.95rem;
  width: 1.125rem;
}

.role-preview-label { color: var(--p-text-muted-color, #6b7385); font-size: 0.8rem; }

.user-badge {
  align-items: center;
  background: var(--p-surface-100, #eceff5);
  border-radius: 50%;
  color: var(--p-text-color, #3b4660);
  display: flex;
  font-size: 0.75rem;
  font-weight: 600;
  height: 2rem;
  justify-content: center;
  width: 2rem;
}

.workspace {
  display: grid;
  gap: 1rem;
}

.role-summary {
  background: var(--p-primary-50, #eaefff);
  border: 1px solid transparent;
  border-radius: 0.625rem;
  padding: 0.875rem 1rem;
}

.role-summary-heading {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  justify-content: space-between;
}

.role-summary-heading p,
.authorization-note {
  color: var(--p-text-muted-color, #6b7385);
  font-size: 0.8rem;
  margin: 0.2rem 0 0;
}

.role-summary ul {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1.5rem;
  margin: 0.75rem 0 0;
  padding-left: 1.125rem;
}

.role-summary li {
  font-size: 0.85rem;
}

.preview-notice {
  background: var(--p-surface-0, #fff);
  border: 1px solid var(--p-surface-200, #e3e6eb);
  border-radius: 1rem;
  color: var(--p-text-muted-color, #6b7385);
  font-size: 0.7rem;
  padding: 0.2rem 0.55rem;
}

@media (max-width: 760px) {
  .menu-item {
    white-space: nowrap;
    width: auto;
  }

  .role-preview-label { display: none; }

  .role-summary ul {
    display: block;
  }
}
</style>
