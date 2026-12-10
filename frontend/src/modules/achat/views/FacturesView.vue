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
import type { BcResponse } from '../types/bc.types';
import type { CreateFactureRequest, FactureResponse, ModePaiement, PaiementResponse } from '../types/facture.types';
import { bonsCommandeApi } from '../api/bonsCommande.api';
import { facturesApi } from '../api/factures.api';
import { paiementsApi } from '../api/paiements.api';
import { receptionsApi } from '../api/receptions.api';
import { useAchatAction } from '../composables/useAchatAction';
import { formatDateIso, formatMontantAr } from '@/shared/utils/formatters';
import type { UserRole } from '@/shared/types/common.types';
import type { ReceptionResponse } from '../types/reception.types';
import FactureFiche from '../components/FactureFiche.vue';

const props = defineProps<{ role: UserRole; initialBcId?: number }>();
const emit = defineEmits<{ openCommande: [bcId: number] }>();
const { loading, error, run } = useAchatAction();
const commandes = ref<BcResponse[]>([]);
const factures = ref<FactureResponse[]>([]);
const paiements = ref<PaiementResponse[]>([]);
const selectedFacture = ref<FactureResponse>();
const detailFacture = ref<FactureResponse>();
const receptions = ref<ReceptionResponse[]>([]);
const dialogVisible = ref(false);
const paymentDialogVisible = ref(false);
const dateEcheance = ref('');
const paymentMode = ref<ModePaiement>('VIREMENT');
const paymentDate = ref(new Date().toISOString().slice(0, 10));
const paymentReference = ref('');
const executingPaymentId = ref<number>();
const transactionReference = ref('');
const modes = [
  { label: 'Virement', value: 'VIREMENT' },
  { label: 'Chèque', value: 'CHEQUE' },
  { label: 'Espèces', value: 'ESPECES' }
];
const form = reactive<CreateFactureRequest>({
  bcId: 0,
  numeroFactureFournisseur: '',
  dateFacture: new Date().toISOString().slice(0, 10),
  lignes: []
});
const commandeDetail = computed(() =>
  detailFacture.value
    ? commandes.value.find((commande) => commande.id === detailFacture.value?.bcId)
    : undefined
);

async function load(): Promise<void> {
  const commandList = await run(() => bonsCommandeApi.lister());
  if (!commandList) return;
  commandes.value = commandList;
  const results = await run(() =>
    Promise.all(commandList.map((bc) => facturesApi.listerParBonCommande(bc.id)))
  );
  if (results) factures.value = results.flat();
}

function openCreate(): void {
  detailFacture.value = undefined;
  form.bcId = 0;
  form.numeroFactureFournisseur = '';
  form.dateFacture = new Date().toISOString().slice(0, 10);
  form.lignes = [];
  dateEcheance.value = '';
  dialogVisible.value = true;
}

function selectCommand(bcId: number): void {
  const command = commandes.value.find((item) => item.id === bcId);
  form.bcId = bcId;
  form.lignes = command?.lignes
    .filter((line) => line.quantiteRecue > 0)
    .map((line) => ({
      ligneBcId: line.id,
      quantiteFacturee: line.quantiteRecue,
      prixUnitaireFacture: line.prixUnitaire
    })) ?? [];
}

async function createInvoice(): Promise<void> {
  if (!form.bcId || !form.numeroFactureFournisseur.trim() || !form.lignes.length) {
    error.value = 'Sélectionnez une commande reçue et renseignez le numéro de facture.';
    return;
  }
  const result = await run(() => facturesApi.creer(form, dateEcheance.value || undefined));
  if (result) {
    dialogVisible.value = false;
    await load();
    await openDetail(result);
  }
}

async function reevaluate(invoice: FactureResponse): Promise<void> {
  const updated = await run(() => facturesApi.reevaluer(invoice.id));
  if (updated && detailFacture.value?.id === updated.id) {
    detailFacture.value = updated;
  }
  await load();
}

async function openDetail(invoice: FactureResponse): Promise<void> {
  const related = await run(() =>
    Promise.all([
      facturesApi.getById(invoice.id),
      receptionsApi.listerParBonCommande(invoice.bcId),
      paiementsApi.listerParFacture(invoice.id)
    ])
  );
  if (!related) return;
  const [freshInvoice, relatedReceptions, invoicePayments] = related;
  detailFacture.value = freshInvoice;
  selectedFacture.value = freshInvoice;
  receptions.value = relatedReceptions;
  paiements.value = invoicePayments;
}

function backToList(): void {
  detailFacture.value = undefined;
  receptions.value = [];
  paiements.value = [];
}

async function openPayment(invoice: FactureResponse): Promise<void> {
  selectedFacture.value = invoice;
  const result = await run(() => paiementsApi.listerParFacture(invoice.id));
  if (result) {
    paiements.value = result;
    paymentDialogVisible.value = true;
  }
}

async function planPayment(): Promise<void> {
  if (!selectedFacture.value) return;
  const result = await run(() =>
    paiementsApi.planifier({
      factureId: selectedFacture.value!.id,
      modePaiement: paymentMode.value,
      datePaiementPrevue: paymentDate.value,
      referencePiece: paymentReference.value || undefined
    })
  );
  if (result) {
    paymentReference.value = '';
    await openPayment(selectedFacture.value);
    await load();
  }
}

function startExecution(paymentId: number): void {
  executingPaymentId.value = paymentId;
  transactionReference.value = '';
}

async function executePayment(payment: PaiementResponse): Promise<void> {
  if (!transactionReference.value.trim()) {
    error.value = 'La référence de transaction est obligatoire.';
    return;
  }
  const result = await run(() => paiementsApi.executer(payment.id, transactionReference.value));
  const factureId = selectedFacture.value?.id;
  if (result && factureId) {
    executingPaymentId.value = undefined;
    transactionReference.value = '';
    const updatedInvoice = await run(() => facturesApi.getById(factureId));
    if (updatedInvoice) {
      selectedFacture.value = updatedInvoice;
      if (detailFacture.value?.id === factureId) detailFacture.value = updatedInvoice;
      await openPayment(updatedInvoice);
    }
    await load();
  }
}

function formatAmount(amount: number): string {
  return formatMontantAr(amount);
}

watch(
  () => props.initialBcId,
  async (bcId) => {
    await load();
    if (!bcId) return;
    const invoice = factures.value.find((item) => item.bcId === bcId);
    if (invoice) {
      await openDetail(invoice);
      return;
    }
    const command = commandes.value.find((item) => item.id === bcId);
    if (!command) {
      error.value = `Bon de commande ${bcId} introuvable.`;
      return;
    }
    openCreate();
    selectCommand(bcId);
  },
  { immediate: true }
);
</script>

<template>
  <section class="page">
    <Message v-if="error" severity="error" :closable="false">{{ error }}</Message>
    <template v-if="detailFacture">
      <div class="breadcrumb">
        <Button label="Factures et paiements" text @click="backToList" /> › {{ detailFacture.numeroFactureFournisseur }}
      </div>
      <FactureFiche
        :facture="detailFacture"
        :commande="commandeDetail"
        :receptions="receptions"
        :paiements="paiements"
        :role="role"
        :loading="loading"
        @reevaluate="reevaluate"
        @open-payments="openPayment"
        @open-commande="emit('openCommande', $event)"
      />
    </template>
    <template v-else>
      <header class="page-heading">
        <div><h1>Factures et paiements</h1><p>Factures fournisseurs, rapprochement 3-way, échéances et règlements.</p></div>
        <Button label="Saisir une facture" icon="pi pi-plus" @click="openCreate" />
      </header>
      <DataTable :value="factures" :loading="loading" data-key="id" striped-rows responsive-layout="scroll">
        <Column field="id" header="ID" />
        <Column field="numeroFactureFournisseur" header="Facture fournisseur" />
        <Column field="referenceBc" header="Bon de commande" />
        <Column field="fournisseurNom" header="Fournisseur" />
        <Column field="montantTotal" header="Montant"><template #body="{ data }">{{ formatAmount(data.montantTotal) }}</template></Column>
        <Column header="Échéance"><template #body="{ data }">{{ formatDateIso(data.dateEcheancePaiement) }}</template></Column>
        <Column header="Statut"><template #body="{ data }"><Tag :severity="data.bloquee ? 'danger' : data.statut === 'PAYEE' ? 'success' : 'info'" :value="data.bloquee ? 'Bloquée' : data.statut === 'PAYEE' ? 'Payée' : 'Validée'" /></template></Column>
        <Column header="">
          <template #body="{ data }">
            <Button label="Voir la fiche" icon="pi pi-eye" size="small" @click="openDetail(data)" />
          </template>
        </Column>
      </DataTable>
      <Message v-if="!factures.length && !loading" severity="info" :closable="false">Aucune facture fournisseur enregistrée.</Message>
    </template>

    <Dialog v-model:visible="dialogVisible" modal header="Saisir une facture fournisseur" :style="{ width: 'min(48rem, 96vw)' }">
      <form class="form-grid" @submit.prevent="createInvoice">
        <label class="wide">Commande<Select :model-value="form.bcId" :options="commandes" option-label="reference" option-value="id" placeholder="Choisir une commande" @update:model-value="selectCommand" /></label>
        <label>Numéro fournisseur<InputText v-model="form.numeroFactureFournisseur" required /></label>
        <label>Date facture<InputText v-model="form.dateFacture" type="date" required /></label>
        <label>Date d’échéance<InputText v-model="dateEcheance" type="date" /></label>
        <div class="wide"><strong>Lignes facturées</strong><p class="muted">Les quantités proposées correspondent aux quantités reçues validées.</p></div>
        <div v-for="line in form.lignes" :key="line.ligneBcId" class="line-row">
          <span>{{ commandes.find((bc) => bc.id === form.bcId)?.lignes.find((item) => item.id === line.ligneBcId)?.articleLibelle }}</span>
          <label>Quantité<InputNumber v-model="line.quantiteFacturee" :min="0" /></label>
          <label>Prix unitaire<InputNumber v-model="line.prixUnitaireFacture" :min="0" mode="currency" currency="MGA" locale="fr-MG" /></label>
        </div>
        <p v-if="form.bcId && !form.lignes.length" class="wide muted">Cette commande n’a pas encore de quantité réceptionnée à facturer.</p>
        <footer class="wide dialog-actions"><Button label="Annuler" severity="secondary" text @click="dialogVisible = false" /><Button type="submit" label="Enregistrer et rapprocher" :loading="loading" /></footer>
      </form>
    </Dialog>

    <Dialog v-model:visible="paymentDialogVisible" modal header="Gestion des paiements" :style="{ width: 'min(44rem, 96vw)' }">
      <template v-if="selectedFacture">
        <p><strong>{{ selectedFacture.numeroFactureFournisseur }}</strong> · {{ formatAmount(selectedFacture.montantTotal) }}</p>
        <Message v-if="selectedFacture.bloquee" severity="warn" :closable="false">Le paiement est impossible tant que la facture est bloquée : {{ selectedFacture.motifBlocage }}</Message>
        <div v-else-if="selectedFacture.statut !== 'PAYEE'" class="payment-form">
          <label>Mode<Select v-model="paymentMode" :options="modes" option-label="label" option-value="value" /></label>
          <label>Date prévue<InputText v-model="paymentDate" type="date" /></label>
          <label>Référence pièce<InputText v-model="paymentReference" /></label>
          <Button label="Planifier" :loading="loading" @click="planPayment" />
        </div>
        <h3>Historique des paiements</h3>
        <ul class="payment-list">
          <li v-for="payment in paiements" :key="payment.id">
            <span>{{ formatAmount(payment.montantPaye) }} · {{ payment.modePaiement }} · {{ formatDateIso(payment.datePaiementPrevue) }} · {{ payment.statut }}</span>
            <div v-if="payment.statut === 'PLANIFIE'" class="execution-actions">
              <Button v-if="executingPaymentId !== payment.id" label="Exécuter" size="small" @click="startExecution(payment.id)" />
              <template v-else>
                <InputText v-model="transactionReference" placeholder="Référence de transaction" />
                <Button label="Confirmer" size="small" :loading="loading" @click="executePayment(payment)" />
                <Button icon="pi pi-times" severity="secondary" text aria-label="Annuler l’exécution" @click="executingPaymentId = undefined" />
              </template>
            </div>
          </li>
          <li v-if="!paiements.length" class="muted">Aucun paiement planifié.</li>
        </ul>
      </template>
    </Dialog>
  </section>
</template>

<style scoped>
.page { display: grid; gap: 1rem; }
.page-heading, .actions, .dialog-actions { align-items: center; display: flex; gap: 0.5rem; justify-content: space-between; }
.page-heading h1 { font-size: 1.4rem; margin: 0; }
.page-heading p, .muted { color: var(--p-text-muted-color); margin: 0.3rem 0 0; }
.breadcrumb { align-items: center; color: var(--p-text-muted-color); display: flex; gap: 0.25rem; }
.form-grid { display: grid; gap: 1rem; grid-template-columns: repeat(2, minmax(0, 1fr)); }
label { display: grid; font-size: 0.85rem; gap: 0.35rem; }
label :deep(.p-inputtext), label :deep(.p-select) { width: 100%; }
.wide { grid-column: 1 / -1; }
.line-row { align-items: end; border-top: 1px solid var(--p-content-border-color); display: grid; gap: 0.75rem; grid-column: 1 / -1; grid-template-columns: 1.5fr 1fr 1.3fr; padding-top: 0.75rem; }
.payment-form { align-items: end; display: grid; gap: 0.75rem; grid-template-columns: repeat(3, 1fr) auto; }
.payment-list { list-style: none; margin: 0; padding: 0; }
.payment-list li { align-items: center; border-top: 1px solid var(--p-content-border-color); display: flex; justify-content: space-between; padding: 0.65rem 0; }
.execution-actions { align-items: center; display: flex; gap: 0.4rem; }
h3 { font-size: 1rem; }
@media (max-width: 700px) { .form-grid, .line-row, .payment-form { grid-template-columns: 1fr; } }
</style>
