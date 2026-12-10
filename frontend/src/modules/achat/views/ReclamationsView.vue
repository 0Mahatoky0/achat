<script setup lang="ts">
import { reactive, ref, watch } from 'vue';
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dialog from 'primevue/dialog';
import InputText from 'primevue/inputtext';
import Message from 'primevue/message';
import Select from 'primevue/select';
import Tag from 'primevue/tag';
import Textarea from 'primevue/textarea';
import type { BcResponse } from '../types/bc.types';
import { bonsCommandeApi } from '../api/bonsCommande.api';
import { reclamationsApi } from '../api/reclamations.api';
import type { CreateReclamationRequest, ReclamationResponse, TypeReclamation } from '../types/reception.types';
import { useAchatAction } from '../composables/useAchatAction';
import { formatDateTimeIso } from '@/shared/utils/formatters';

const props = defineProps<{ initialBcId?: number }>();
const { loading, error, run } = useAchatAction();
const commandes = ref<BcResponse[]>([]);
const reclamations = ref<ReclamationResponse[]>([]);
const createDialogVisible = ref(false);
const closeDialogVisible = ref(false);
const selectedReclamation = ref<ReclamationResponse>();
const resolution = ref('');
const form = reactive<CreateReclamationRequest>({
  bcId: 0,
  ligneBcIds: [],
  typeReclamation: 'AUTRE',
  description: ''
});
const types: Array<{ label: string; value: TypeReclamation }> = [
  { label: 'Détérioration', value: 'DETERIORATION' },
  { label: 'Mauvaise qualité', value: 'MAUVAISE_QUALITE' },
  { label: 'Autre', value: 'AUTRE' }
];

async function load(): Promise<void> {
  const commandList = await run(() => bonsCommandeApi.lister());
  if (!commandList) return;
  commandes.value = commandList;
  const results = await run(() =>
    Promise.all(commandList.map((bc) => reclamationsApi.listerParBonCommande(bc.id)))
  );
  if (results) reclamations.value = results.flat();
}

async function prepare(bcId: number): Promise<void> {
  const prepared = await run(() => reclamationsApi.preparerFormulaire(bcId));
  if (prepared) Object.assign(form, prepared);
}

async function create(): Promise<void> {
  if (!form.bcId || !form.description.trim()) {
    error.value = 'Sélectionnez un bon de commande et décrivez le problème.';
    return;
  }
  const result = await run(() => reclamationsApi.creer(form));
  if (result) {
    createDialogVisible.value = false;
    await load();
  }
}

function openClose(reclamation: ReclamationResponse): void {
  selectedReclamation.value = reclamation;
  resolution.value = '';
  closeDialogVisible.value = true;
}

async function close(): Promise<void> {
  if (!selectedReclamation.value) {
    error.value = 'Sélectionnez une réclamation à clôturer.';
    return;
  }
  if (!resolution.value.trim()) {
    error.value = 'La note de résolution est obligatoire.';
    return;
  }
  const result = await run(() => reclamationsApi.cloturer(selectedReclamation.value!.id, resolution.value));
  if (result) {
    closeDialogVisible.value = false;
    await load();
  }
}

watch(
  () => props.initialBcId,
  async (bcId) => {
    await load();
    if (!bcId) return;
    if (!commandes.value.some((commande) => commande.id === bcId)) {
      error.value = `Bon de commande ${bcId} introuvable.`;
      return;
    }
    await prepare(bcId);
    if (form.bcId === bcId && !error.value) createDialogVisible.value = true;
  },
  { immediate: true }
);
</script>

<template>
  <section class="page">
    <header class="page-heading">
      <div><h1>Réclamations fournisseur</h1><p>Préparer le dossier, simuler l’envoi au fournisseur et suivre sa résolution.</p></div>
      <Button label="Nouvelle réclamation" icon="pi pi-plus" @click="createDialogVisible = true; form.description = ''; form.bcId = 0; form.ligneBcIds = []" />
    </header>
    <Message v-if="error" severity="error" :closable="false">{{ error }}</Message>
    <DataTable :value="reclamations" :loading="loading" data-key="id" striped-rows responsive-layout="scroll">
      <Column field="reference" header="Référence" />
      <Column field="bcId" header="ID bon de commande" />
      <Column field="typeReclamation" header="Type" />
      <Column field="description" header="Description" />
      <Column header="Envoi"><template #body="{ data }">{{ data.emailEnvoye ? 'Email simulé envoyé' : 'Non envoyé' }}</template></Column>
      <Column header="Statut"><template #body="{ data }"><Tag :severity="data.statut === 'RESOLUE' ? 'success' : 'warn'" :value="data.statut" /></template></Column>
      <Column header="Créée le"><template #body="{ data }">{{ formatDateTimeIso(data.dateCreation) }}</template></Column>
      <Column header="Action"><template #body="{ data }"><Button v-if="data.statut !== 'RESOLUE'" label="Clore" size="small" severity="secondary" @click="openClose(data)" /></template></Column>
    </DataTable>

    <Dialog v-model:visible="createDialogVisible" modal header="Préparer une réclamation" :style="{ width: 'min(42rem, 96vw)' }">
      <form class="form-grid" @submit.prevent="create">
        <label class="wide">Bon de commande
          <Select v-model="form.bcId" :options="commandes" option-label="reference" option-value="id" placeholder="Choisir une commande" @update:model-value="prepare" />
        </label>
        <label>Type<Select v-model="form.typeReclamation" :options="types" option-label="label" option-value="value" /></label>
        <label>Réception associée (facultatif)<InputText :value="form.receptionId ?? ''" disabled /></label>
        <label class="wide">Description<Textarea v-model="form.description" rows="4" required /></label>
        <p class="wide muted">La création simule l’envoi d’un email et ajoute une trace d’audit. Aucun email réel n’est envoyé.</p>
        <footer class="wide dialog-actions"><Button label="Annuler" severity="secondary" text @click="createDialogVisible = false" /><Button type="submit" label="Créer et envoyer" icon="pi pi-send" :loading="loading" /></footer>
      </form>
    </Dialog>

    <Dialog v-model:visible="closeDialogVisible" modal header="Clôturer la réclamation" :style="{ width: 'min(34rem, 96vw)' }">
      <label>Note de résolution<Textarea v-model="resolution" rows="3" /></label>
      <footer class="dialog-actions"><Button label="Annuler" severity="secondary" text @click="closeDialogVisible = false" /><Button label="Enregistrer la résolution" :loading="loading" @click="close" /></footer>
    </Dialog>
  </section>
</template>

<style scoped>
.page { display: grid; gap: 1rem; }
.page-heading, .dialog-actions { align-items: center; display: flex; gap: 0.5rem; justify-content: space-between; }
.page-heading h1 { font-size: 1.4rem; margin: 0; }
.page-heading p, .muted { color: var(--p-text-muted-color); margin: 0.3rem 0 0; }
.form-grid { display: grid; gap: 1rem; grid-template-columns: repeat(2, minmax(0, 1fr)); }
label { display: grid; font-size: 0.85rem; gap: 0.35rem; }
label :deep(.p-inputtext), label :deep(.p-textarea), label :deep(.p-select) { width: 100%; }
.wide { grid-column: 1 / -1; }
.dialog-actions { justify-content: flex-end; }
@media (max-width: 650px) { .form-grid { grid-template-columns: 1fr; } }
</style>
