<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dialog from 'primevue/dialog';
import InputNumber from 'primevue/inputnumber';
import InputText from 'primevue/inputtext';
import Message from 'primevue/message';
import Select from 'primevue/select';
import Tag from 'primevue/tag';
import Textarea from 'primevue/textarea';
import type { BcResponse } from '../types/bc.types';
import { bonsCommandeApi } from '../api/bonsCommande.api';
import { receptionsApi } from '../api/receptions.api';
import { retoursApi } from '../api/retours.api';
import type {
  BonRetourResponse,
  CreateReceptionRequest,
  LigneRetourInput,
  ReceptionResponse
} from '../types/reception.types';
import { useAchatAction } from '../composables/useAchatAction';
import { formatMontantAr } from '@/shared/utils/formatters';

const props = defineProps<{ initialBcId?: number }>();
const { loading, error, run } = useAchatAction();
const commandes = ref<BcResponse[]>([]);
const receptions = ref<ReceptionResponse[]>([]);
const bonsRetour = ref<BonRetourResponse[]>([]);
const dialogVisible = ref(false);
const selectedBcId = ref<number>();
const editingReceptionId = ref<number>();
const selectedReception = ref<ReceptionResponse>();
const returnDialogVisible = ref(false);
const returnReason = ref('');
const returnLines = ref<LigneRetourInput[]>([]);
const form = reactive<CreateReceptionRequest>({
  bcId: 0,
  referenceBl: '',
  lignes: []
});
const activeCommand = computed(() => commandes.value.find((item) => item.id === selectedBcId.value));

function totalResteALivrer(command: BcResponse): number {
  return command.lignes.reduce((sum, line) => sum + line.resteALivrer, 0);
}

async function load(): Promise<void> {
  const result = await run(() => bonsCommandeApi.lister());
  if (!result) return;
  commandes.value = result;
  const lists = await run(() => Promise.all(result.map((bc) => receptionsApi.listerParBonCommande(bc.id))));
  if (!lists) return;
  receptions.value = lists.flat();
  const returnLists = await run(() =>
    Promise.all(receptions.value.map((reception) => retoursApi.listerParReception(reception.id)))
  );
  if (returnLists) bonsRetour.value = returnLists.flat();
}

function openReception(bc: BcResponse): void {
  editingReceptionId.value = undefined;
  selectedBcId.value = bc.id;
  form.bcId = bc.id;
  form.referenceBl = '';
  form.lignes = bc.lignes
    .filter((line) => line.resteALivrer > 0)
    .map((line) => ({
      ligneBcId: line.id,
      quantiteBl: line.resteALivrer,
      quantiteRecueBr: line.resteALivrer,
      conformeQualite: true
    }));
  dialogVisible.value = true;
}

function editReception(reception: ReceptionResponse): void {
  const command = commandes.value.find((item) => item.id === reception.bcId);
  if (!command) return;
  selectedBcId.value = command.id;
  editingReceptionId.value = reception.id;
  form.bcId = command.id;
  form.referenceBl = reception.referenceBl;
  form.lignes = reception.lignes.map((line) => ({
    ligneBcId: line.ligneBcId,
    quantiteBl: line.quantiteBl,
    quantiteRecueBr: line.quantiteRecueBr,
    conformeQualite: line.conformeQualite,
    remarqueEcart: line.remarqueEcart ?? undefined
  }));
  dialogVisible.value = true;
}

async function saveDraft(): Promise<void> {
  if (!form.referenceBl.trim() || !form.lignes.length) {
    error.value = 'La référence du BL et au moins une ligne sont obligatoires.';
    return;
  }
  const result = await run(() =>
    editingReceptionId.value
      ? receptionsApi.modifierBrouillon(editingReceptionId.value, form)
      : receptionsApi.creerBrouillon(form)
  );
  if (result) {
    editingReceptionId.value = undefined;
    dialogVisible.value = false;
    await load();
  }
}

async function validate(reception: ReceptionResponse): Promise<void> {
  const result = await run(() => receptionsApi.valider(reception.id));
  if (result) await load();
}

function openReturn(reception: ReceptionResponse): void {
  selectedReception.value = reception;
  returnReason.value = '';
  returnLines.value = reception.lignes
    .filter((line) => line.quantiteRecueBr > 0)
    .map((line) => ({
      ligneReceptionId: line.ligneBcId,
      quantiteRetournee: 0,
      motifRetour: 'DEFECTUEUX'
    }));
  returnDialogVisible.value = true;
}

async function createReturn(): Promise<void> {
  if (!selectedReception.value) {
    error.value = 'Sélectionnez une réception pour établir le bon de retour.';
    return;
  }
  if (!returnReason.value.trim()) {
    error.value = 'Le motif global du retour est obligatoire.';
    return;
  }
  const lines = returnLines.value.filter((line) => line.quantiteRetournee > 0);
  if (!lines.length) {
    error.value = 'Aucune quantité reçue ne peut être retournée.';
    return;
  }
  const returned = await run(() =>
    retoursApi.creer({
      receptionId: selectedReception.value!.id,
      motifGlobal: returnReason.value,
      lignes: lines
    })
  );
  if (returned) {
    returnDialogVisible.value = false;
    const validated = await run(() => retoursApi.valider(returned.id));
    if (validated) await load();
  }
}

watch(
  () => props.initialBcId,
  async (bcId) => {
    await load();
    if (!bcId) return;
    const commande = commandes.value.find((item) => item.id === bcId);
    if (!commande) {
      error.value = `Bon de commande ${bcId} introuvable.`;
      return;
    }
    if (commande.statut === 'RECEPTIONNE' || commande.statut === 'CLOTURE') {
      error.value = `${commande.reference} est déjà entièrement réceptionné.`;
      return;
    }
    openReception(commande);
  },
  { immediate: true }
);
</script>

<template>
  <section class="page">
    <header class="page-heading"><div><h1>Réceptions et bons de retour</h1><p>Contrôle BL/BR, validation et suivi du reste à livrer.</p></div></header>
    <Message v-if="error" severity="error" :closable="false">{{ error }}</Message>
    <h2>Commandes en attente ou partielles</h2>
    <DataTable :value="commandes.filter((bc) => bc.statut !== 'RECEPTIONNE')" :loading="loading" data-key="id" striped-rows responsive-layout="scroll">
      <Column field="reference" header="Bon de commande" />
      <Column field="fournisseurNom" header="Fournisseur" />
      <Column header="Reste à livrer"><template #body="{ data }">{{ totalResteALivrer(data) }}</template></Column>
      <Column header="Action"><template #body="{ data }"><Button label="Saisir un BL" icon="pi pi-plus" size="small" @click="openReception(data)" /></template></Column>
    </DataTable>

    <h2>Bons de réception</h2>
    <DataTable :value="receptions" data-key="id" striped-rows responsive-layout="scroll">
      <Column field="referenceBr" header="Référence BR" />
      <Column field="referenceBl" header="Référence BL" />
      <Column field="referenceBc" header="Commande" />
      <Column header="État"><template #body="{ data }"><Tag :severity="data.statut === 'ECART_SIGNALE' ? 'warn' : 'info'" :value="data.statut === 'VALIDEE' ? 'Validée' : data.statut === 'ECART_SIGNALE' ? 'Écart BL/BR' : 'Brouillon'" /></template></Column>
      <Column header="Stock"><template #body="{ data }">{{ data.stockMisAJour ? 'Mis à jour' : 'En attente' }}</template></Column>
      <Column header="Actions"><template #body="{ data }">
        <div class="actions">
          <Button v-if="data.statut !== 'VALIDEE'" label="Corriger" size="small" severity="secondary" @click="editReception(data)" />
          <Button v-if="data.statut !== 'VALIDEE'" label="Valider" size="small" :loading="loading" @click="validate(data)" />
          <Button v-else label="Créer un retour" severity="secondary" size="small" @click="openReturn(data)" />
        </div>
      </template></Column>
    </DataTable>

    <h2>Bons de retour</h2>
    <DataTable :value="bonsRetour" data-key="id" striped-rows responsive-layout="scroll">
      <Column field="reference" header="Référence" />
      <Column field="referenceBr" header="Bon de réception" />
      <Column field="bcId" header="ID bon de commande" />
      <Column header="Impact financier"><template #body="{ data }">{{ formatMontantAr(data.impactFinancier) }}</template></Column>
      <Column field="statut" header="Statut" />
    </DataTable>

    <Dialog v-model:visible="dialogVisible" modal header="Brouillon de réception" :style="{ width: 'min(52rem, 96vw)' }">
      <form class="form-grid" @submit.prevent="saveDraft">
        <label class="wide">Commande<Select v-model="selectedBcId" :options="commandes.filter((bc) => bc.statut !== 'RECEPTIONNE')" option-label="reference" option-value="id" @update:model-value="(id) => { const bc = commandes.find((item) => item.id === id); if (bc) openReception(bc); }" /></label>
        <label class="wide">Référence du bon de livraison<InputText v-model="form.referenceBl" required /></label>
        <div v-for="(line, index) in form.lignes" :key="line.ligneBcId" class="line-row">
          <strong>{{ activeCommand?.lignes.find((item) => item.id === line.ligneBcId)?.articleLibelle }}</strong>
          <label>Quantité BL<InputNumber v-model="line.quantiteBl" :min="0" /></label>
          <label>Quantité BR<InputNumber v-model="line.quantiteRecueBr" :min="0" /></label>
          <label>Qualité conforme<Select v-model="line.conformeQualite" :options="[{ label: 'Oui', value: true }, { label: 'Non', value: false }]" option-label="label" option-value="value" /></label>
        </div>
        <footer class="wide dialog-actions">
          <Button label="Annuler" severity="secondary" text @click="dialogVisible = false" />
          <Button type="submit" label="Enregistrer le brouillon" :loading="loading" />
        </footer>
      </form>
    </Dialog>

    <Dialog v-model:visible="returnDialogVisible" modal header="Établir un bon de retour" :style="{ width: 'min(34rem, 96vw)' }">
      <label>Motif global<Textarea v-model="returnReason" rows="3" placeholder="Décrire le problème constaté" /></label>
      <div v-for="line in returnLines" :key="line.ligneReceptionId" class="return-line">
        <strong>{{ selectedReception?.lignes.find((item) => item.ligneBcId === line.ligneReceptionId)?.articleLibelle }}</strong>
        <label>Quantité<InputNumber v-model="line.quantiteRetournee" :min="0" :max="selectedReception?.lignes.find((item) => item.ligneBcId === line.ligneReceptionId)?.quantiteRecueBr" /></label>
        <label>Motif<Select v-model="line.motifRetour" :options="[{ label: 'Défectueux', value: 'DEFECTUEUX' }, { label: 'Trop perçu', value: 'TROP_PERCU' }]" option-label="label" option-value="value" /></label>
      </div>
      <footer class="dialog-actions"><Button label="Annuler" severity="secondary" text @click="returnDialogVisible = false" /><Button label="Créer et valider le retour" severity="danger" :loading="loading" @click="createReturn" /></footer>
    </Dialog>
  </section>
</template>

<style scoped>
.page { display: grid; gap: 1rem; }
.page-heading h1 { font-size: 1.4rem; margin: 0; }
.page-heading p, .muted { color: var(--p-text-muted-color); margin: 0.3rem 0 0; }
h2 { font-size: 1rem; margin: 0; }
.actions, .dialog-actions { align-items: center; display: flex; gap: 0.5rem; justify-content: flex-end; }
.form-grid { display: grid; gap: 1rem; grid-template-columns: repeat(2, minmax(0, 1fr)); }
label { display: grid; font-size: 0.85rem; gap: 0.35rem; }
label :deep(.p-inputtext), label :deep(.p-textarea), label :deep(.p-select) { width: 100%; }
.wide { grid-column: 1 / -1; }
.line-row { align-items: end; border-top: 1px solid var(--p-content-border-color); display: grid; gap: 0.75rem; grid-column: 1 / -1; grid-template-columns: 1.5fr repeat(3, 1fr); padding-top: 0.75rem; }
.return-line { align-items: end; border-top: 1px solid var(--p-content-border-color); display: grid; gap: 0.75rem; grid-template-columns: 1.5fr 1fr 1fr; padding-top: 0.75rem; }
@media (max-width: 700px) { .form-grid, .line-row { grid-template-columns: 1fr; } }
</style>
