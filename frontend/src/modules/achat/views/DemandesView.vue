<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Dialog from 'primevue/dialog';
import InputNumber from 'primevue/inputnumber';
import InputText from 'primevue/inputtext';
import Message from 'primevue/message';
import Tag from 'primevue/tag';
import Textarea from 'primevue/textarea';
import type { UserRole } from '@/shared/types/common.types';
import { formatDateIso, formatMontantAr } from '@/shared/utils/formatters';
import { demandesAchatApi } from '../api/demandesAchat.api';
import { proformasApi } from '../api/proformas.api';
import { stockAchatApi } from '../api/stockAchat.api';
import type { DemandeAchatForm, DemandeAchatModel, DemandeStatut } from '../types/mock.models';
import type { ProformaOffreResponse } from '../types/proforma.types';
import type { VerificationStockResponse } from '../types/stock.types';
import { useAchatAction } from '../composables/useAchatAction';

const props = defineProps<{ role: UserRole; userId: number; initialDaId?: number }>();
const emit = defineEmits<{ openComparison: [daId: number] }>();
const { loading, error, run } = useAchatAction();
const demandes = ref<DemandeAchatModel[]>([]);
const detail = ref<DemandeAchatModel>();
const offresDetail = ref<ProformaOffreResponse[]>([]);
const selectedForEdit = ref<DemandeAchatModel>();
const formVisible = ref(false);
const decisionVisible = ref(false);
const decisionMotif = ref('');
const stockResult = ref('');
const stockVerification = ref<VerificationStockResponse>();
const isRequester = computed(() => props.role === 'DEMANDEUR');
const canDecide = computed(() => props.role === 'SUPERIEUR');
const canCheckStock = computed(() => props.role === 'ACHAT');
const canOpenComparison = computed(
  () =>
    props.role !== 'SUPERIEUR' &&
    (detail.value?.statut === 'CHOIX_EN_COURS' ||
      (props.role === 'ACHAT' && detail.value?.statut === 'PROFORMA_A_SAISIR'))
);

const emptyForm = (): DemandeAchatForm => ({
  objet: '',
  dateSouhaitee: new Date().toISOString().slice(0, 10),
  centreCout: '',
  justification: '',
  lignes: [{ designation: '', quantite: 1, prixUnitaireEstime: 0 }]
});
const form = reactive<DemandeAchatForm>(emptyForm());
const montantEstimeForm = computed(() =>
  form.lignes.reduce((total, ligne) => total + ligne.quantite * ligne.prixUnitaireEstime, 0)
);

const statusLabels: Record<DemandeStatut, string> = {
  EN_ATTENTE_VALIDATION: 'En attente de validation',
  REJETEE: 'Rejetée',
  VERIFICATION_STOCK: 'Vérification du stock',
  PROFORMA_A_SAISIR: 'Pro-forma à saisir',
  CHOIX_EN_COURS: 'Choix en cours',
  BC_LANCE: 'Bon de commande lancé',
  DISTRIBUEE: 'Distribuée'
};
const statusSeverity: Record<DemandeStatut, 'success' | 'warn' | 'danger' | 'info' | 'secondary'> = {
  EN_ATTENTE_VALIDATION: 'warn',
  REJETEE: 'danger',
  VERIFICATION_STOCK: 'info',
  PROFORMA_A_SAISIR: 'info',
  CHOIX_EN_COURS: 'info',
  BC_LANCE: 'success',
  DISTRIBUEE: 'success'
};
const workflowSteps = [
  'Demande',
  'Validation',
  'Stock',
  'Pro-forma',
  'Choix',
  'Bon de commande',
  'Réception',
  'Facture',
  'Paiement'
];
const workflowStep: Record<DemandeStatut, number> = {
  EN_ATTENTE_VALIDATION: 1,
  REJETEE: 1,
  VERIFICATION_STOCK: 2,
  PROFORMA_A_SAISIR: 3,
  CHOIX_EN_COURS: 4,
  BC_LANCE: 5,
  DISTRIBUEE: 2
};

function statusLabel(status: DemandeStatut): string {
  return statusLabels[status];
}

function statusSeverityFor(status: DemandeStatut): 'success' | 'warn' | 'danger' | 'info' | 'secondary' {
  return statusSeverity[status];
}

function amountOf(demande: DemandeAchatModel): number {
  return demande.lignes.reduce(
    (total, ligne) => total + ligne.quantite * ligne.prixUnitaireEstime,
    0
  );
}

async function load(): Promise<void> {
  const result = await run(() => demandesAchatApi.lister(props.role, props.userId));
  if (result) demandes.value = result;
  if (detail.value) {
    const refreshed = await run(() => demandesAchatApi.getById(detail.value!.id));
    if (refreshed) {
      detail.value = refreshed;
      const offers = await run(() => proformasApi.listerParDemande(refreshed.id));
      if (offers) offresDetail.value = offers;
    }
  }
}

async function openDetailById(daId: number): Promise<void> {
  offresDetail.value = [];
  const demande = await run(() => demandesAchatApi.getById(daId));
  if (demande) {
    detail.value = demande;
    const offers = await run(() => proformasApi.listerParDemande(daId));
    if (offers) offresDetail.value = offers;
    formVisible.value = false;
  }
}

async function openDetail(demande: DemandeAchatModel): Promise<void> {
  detail.value = demande;
  offresDetail.value = [];
  formVisible.value = false;
  const offers = await run(() => proformasApi.listerParDemande(demande.id));
  if (offers) offresDetail.value = offers;
}

function openCreate(): void {
  Object.assign(form, emptyForm());
  selectedForEdit.value = undefined;
  detail.value = undefined;
  offresDetail.value = [];
  formVisible.value = true;
}

function addLine(): void {
  form.lignes.push({ designation: '', quantite: 1, prixUnitaireEstime: 0 });
}

function removeLine(index: number): void {
  if (form.lignes.length > 1) form.lignes.splice(index, 1);
}

function editDemande(demande: DemandeAchatModel): void {
  Object.assign(form, {
    objet: demande.objet,
    dateSouhaitee: demande.dateSouhaitee,
    centreCout: demande.centreCout,
    justification: demande.justification,
    lignes: demande.lignes.map((line) => ({
      designation: line.designation,
      quantite: line.quantite,
      prixUnitaireEstime: line.prixUnitaireEstime
    }))
  });
  selectedForEdit.value = demande;
  detail.value = undefined;
  offresDetail.value = [];
  formVisible.value = true;
}

async function save(): Promise<void> {
  const validLines = form.lignes.every(
    (line) => line.designation.trim() && line.quantite > 0 && line.prixUnitaireEstime >= 0
  );
  if (!form.objet.trim() || !form.dateSouhaitee || !form.centreCout.trim() ||
      !form.justification.trim() || !validLines) {
    error.value = 'Complétez le besoin, la date, le centre de coût, la justification et toutes les lignes.';
    return;
  }
  const saved = await run(() =>
    selectedForEdit.value
      ? demandesAchatApi.modifier(selectedForEdit.value.id, form)
      : demandesAchatApi.creer(form, props.userId, `Utilisateur ${props.userId}`)
  );
  if (saved) {
    selectedForEdit.value = undefined;
    formVisible.value = false;
    detail.value = saved;
    offresDetail.value = [];
    await load();
  }
}

async function decide(approved: boolean): Promise<void> {
  if (!detail.value) return;
  const result = await run(() =>
    demandesAchatApi.decider(
      detail.value!.id,
      approved ? { statut: 'APPROUVEE' } : { statut: 'REJETEE', motif: decisionMotif.value },
      `Supérieur ${props.userId}`,
      props.userId
    )
  );
  if (result) {
    detail.value = result;
    decisionVisible.value = false;
    decisionMotif.value = '';
    await load();
  }
}

async function checkStock(demande: DemandeAchatModel): Promise<void> {
  const result = await run(() => stockAchatApi.verifier(demande.id));
  if (!result) return;
  stockVerification.value = result;
  const demandeMultiLignes = demande.lignes.length > 1;
  stockResult.value = demandeMultiLignes
    ? 'La simulation du contrat backend ne vérifie qu’un article par demande. Cette demande multi-lignes passe en consultation fournisseur.'
    : result.disponibleEnStock
      ? `${result.quantiteDisponible} unité(s) disponibles : la distribution peut être préparée.`
      : `${result.quantiteDisponible} unité(s) disponibles sur ${result.quantiteDemandee} : la consultation fournisseur est nécessaire.`;
  if (!result.disponibleEnStock || demandeMultiLignes) {
    await run(() => demandesAchatApi.marquerEnConsultation(demande.id));
    await load();
  }
}

async function distributeStock(demande: DemandeAchatModel): Promise<void> {
  const verification = stockVerification.value;
  if (!verification || verification.daId !== demande.id || !verification.disponibleEnStock) return;
  const distribution = await run(() =>
    stockAchatApi.distribuer(
      { daId: demande.id, quantiteDistribuee: verification.quantiteDemandee },
      props.userId
    )
  );
  if (!distribution) return;
  stockVerification.value = undefined;
  stockResult.value = `${distribution.quantiteDistribuee} unité(s) distribuée(s) depuis le stock.`;
  await load();
}

watch(
  () => [props.role, props.userId],
  async () => {
    detail.value = undefined;
    formVisible.value = false;
    await load();
    if (props.initialDaId) await openDetailById(props.initialDaId);
  },
  { immediate: true }
);
watch(
  () => props.initialDaId,
  async (daId) => {
    if (daId) await openDetailById(daId);
  }
);
</script>

<template>
  <section class="page">
    <Message v-if="error" severity="error" :closable="false">{{ error }}</Message>
    <Message v-if="stockResult" severity="info" :closable="true" @close="stockResult = ''">
      {{ stockResult }}
    </Message>

    <template v-if="formVisible">
      <div class="breadcrumb"><Button label="Demandes d’achat" text @click="formVisible = false" /> › Nouvelle demande</div>
      <header class="page-heading">
        <div>
          <h1>{{ selectedForEdit ? 'Corriger la demande' : 'Créer une demande d’achat' }}</h1>
          <p>Décrivez le besoin, ajoutez les articles et soumettez la demande au supérieur hiérarchique.</p>
        </div>
        <Button label="← Retour à la liste" severity="secondary" text @click="formVisible = false" />
      </header>
      <form class="form-grid panel" @submit.prevent="save">
        <label>Objet<InputText v-model="form.objet" required /></label>
        <label>Date souhaitée<InputText v-model="form.dateSouhaitee" type="date" required /></label>
        <label>Centre de coût<InputText v-model="form.centreCout" required /></label>
        <label class="wide">Justification<Textarea v-model="form.justification" rows="3" required /></label>
        <div class="wide line-header">
          <div><h2>Articles demandés</h2><p>{{ form.lignes.length }} ligne(s)</p></div>
          <Button type="button" label="Ajouter une ligne" icon="pi pi-plus" size="small" text @click="addLine" />
        </div>
        <p class="wide integration-note">
          Le formulaire accepte plusieurs articles. Le contrat backend actuel de demande représente un seul article ; l’intégration réelle devra être alignée avant connexion.
        </p>
        <div v-for="(line, index) in form.lignes" :key="index" class="line-row">
          <InputText v-model="line.designation" placeholder="Nom de l’article" aria-label="Désignation" required />
          <InputNumber v-model="line.quantite" :min="1" placeholder="Quantité" aria-label="Quantité" />
          <InputNumber v-model="line.prixUnitaireEstime" :min="0" mode="currency" currency="MGA" locale="fr-MG" placeholder="Prix estimé" aria-label="Prix unitaire estimé" />
          <strong class="line-total">{{ formatMontantAr(line.quantite * line.prixUnitaireEstime) }}</strong>
          <Button type="button" icon="pi pi-trash" severity="danger" text aria-label="Supprimer la ligne" :disabled="form.lignes.length === 1" @click="removeLine(index)" />
        </div>
        <div class="wide estimate-summary">
          <span>Montant total estimé</span><strong>{{ formatMontantAr(montantEstimeForm) }}</strong>
          <Tag :severity="montantEstimeForm > 100_000 ? 'warn' : 'info'" :value="montantEstimeForm > 100_000 ? 'Circuit : Direction Générale (> 100 000 Ar)' : 'Circuit : Finance (≤ 100 000 Ar)'" />
        </div>
        <footer class="wide dialog-actions">
          <Button type="button" label="Annuler" severity="secondary" text @click="formVisible = false" />
          <Button type="submit" label="Soumettre la demande" icon="pi pi-check" :loading="loading" />
        </footer>
      </form>
    </template>

    <template v-else-if="detail">
      <div class="breadcrumb">
        <Button label="Demandes d’achat" text @click="detail = undefined" /> › {{ detail.numero }}
      </div>
      <header class="page-heading">
        <div>
          <h1>{{ detail.numero }} · {{ detail.objet }}</h1>
          <p>Fiche de demande d’achat</p>
        </div>
        <Tag :value="statusLabel(detail.statut)" :severity="statusSeverity[detail.statut]" />
        <span class="spacer"></span>
        <Button label="← Retour à la liste" severity="secondary" text @click="detail = undefined" />
      </header>
      <section class="action-bar">
        <strong>Actions</strong><span class="muted">· {{ role }}</span><span class="spacer"></span>
        <Button
          v-if="canDecide && detail.statut === 'EN_ATTENTE_VALIDATION'"
          label="Décider de la demande"
          icon="pi pi-check-square"
          @click="decisionVisible = true"
        />
        <template v-if="canCheckStock && detail.statut === 'VERIFICATION_STOCK'">
          <Button label="Vérifier le stock" icon="pi pi-search" severity="secondary" :loading="loading" @click="checkStock(detail)" />
          <Button
            v-if="stockVerification?.daId === detail.id && stockVerification?.disponibleEnStock"
            label="Distribuer depuis le stock"
            icon="pi pi-check"
            :loading="loading"
            @click="distributeStock(detail)"
          />
        </template>
        <Button
          v-if="isRequester && detail.statut === 'REJETEE' && detail.demandeurId === userId"
          label="Corriger et resoumettre"
          icon="pi pi-pencil"
          @click="editDemande(detail)"
        />
        <Button
          v-if="canOpenComparison"
          label="Ouvrir les pro-forma et la comparaison"
          icon="pi pi-chart-bar"
          @click="emit('openComparison', detail.id)"
        />
        <span v-if="!((canDecide && detail.statut === 'EN_ATTENTE_VALIDATION') || (canCheckStock && detail.statut === 'VERIFICATION_STOCK') || (isRequester && detail.statut === 'REJETEE' && detail.demandeurId === userId) || canOpenComparison)" class="muted">
          Aucune action disponible pour ce rôle à ce statut.
        </span>
      </section>

      <div class="detail-grid">
        <section class="panel">
          <h2>Informations de la demande</h2>
          <dl class="details">
            <dt>Demandeur</dt><dd>{{ detail.demandeurNom }}</dd>
            <dt>Montant total estimé</dt><dd><strong>{{ formatMontantAr(amountOf(detail)) }}</strong></dd>
            <dt>Articles / quantité totale</dt><dd>{{ detail.lignes.length }} ligne(s) · {{ detail.lignes.reduce((sum, line) => sum + line.quantite, 0) }} unité(s)</dd>
            <dt>Date souhaitée</dt><dd>{{ formatDateIso(detail.dateSouhaitee) }}</dd>
            <dt>Centre de coût</dt><dd>{{ detail.centreCout }}</dd>
            <dt>Circuit de décision</dt><dd>{{ amountOf(detail) > 100_000 ? 'Direction Générale (> 100 000 Ar)' : 'Finance (≤ 100 000 Ar)' }}</dd>
            <dt>Justification</dt><dd>{{ detail.justification }}</dd>
            <template v-if="detail.motifRejet"><dt>Motif du rejet</dt><dd class="rejection">{{ detail.motifRejet }}</dd></template>
          </dl>
        </section>
        <section class="panel">
          <h2>Avancement du dossier</h2>
          <ol class="workflow">
            <li v-for="(step, index) in workflowSteps" :key="step" :class="{ complete: index < workflowStep[detail.statut], current: index === workflowStep[detail.statut] }">
              {{ step }}
            </li>
          </ol>
        </section>
      </div>

      <section class="panel">
        <h2>Lignes de la demande ({{ detail.lignes.length }})</h2>
        <DataTable :value="detail.lignes" data-key="id" striped-rows responsive-layout="scroll">
          <Column field="designation" header="Article" />
          <Column field="quantite" header="Quantité" />
          <Column header="Prix unitaire estimé"><template #body="{ data }">{{ formatMontantAr(data.prixUnitaireEstime) }}</template></Column>
          <Column header="Sous-total estimé"><template #body="{ data }">{{ formatMontantAr(data.quantite * data.prixUnitaireEstime) }}</template></Column>
        </DataTable>
      </section>
      <section v-if="offresDetail.length" class="panel">
        <h2>Offres des fournisseurs</h2>
        <DataTable :value="offresDetail" data-key="id" striped-rows responsive-layout="scroll">
          <Column field="fournisseurNom" header="Fournisseur" />
          <Column header="Prix total"><template #body="{ data }">{{ formatMontantAr(data.montantTotal) }}</template></Column>
          <Column header="Livraison"><template #body="{ data }">{{ data.delaiLivraisonJours }} j</template></Column>
          <Column header="Paiement"><template #body="{ data }">{{ data.delaiPaiementJours }} j</template></Column>
        </DataTable>
      </section>
      <section class="panel">
        <h2>Historique</h2>
        <ol class="history"><li v-for="(event, index) in detail.historique" :key="`${index}-${event}`">{{ event }}</li></ol>
      </section>

      <Dialog v-model:visible="decisionVisible" modal header="Décision hiérarchique" :style="{ width: 'min(36rem, 96vw)' }">
        <p><strong>{{ detail.numero }} · {{ detail.objet }}</strong></p>
        <label>Motif obligatoire en cas de rejet<Textarea v-model="decisionMotif" rows="3" /></label>
        <footer class="dialog-actions">
          <Button label="Rejeter" severity="danger" :loading="loading" :disabled="!decisionMotif.trim()" @click="decide(false)" />
          <Button label="Approuver" icon="pi pi-check" :loading="loading" @click="decide(true)" />
        </footer>
      </Dialog>
    </template>

    <template v-else>
      <header class="page-heading">
        <div><h1>Demandes d’achat</h1><p>Liste des demandes, fiches détaillées, validation hiérarchique et contrôle du stock.</p></div>
        <Button v-if="isRequester" label="Nouvelle demande" icon="pi pi-plus" @click="openCreate" />
      </header>
      <DataTable :value="demandes" :loading="loading" data-key="id" striped-rows responsive-layout="scroll">
        <Column field="numero" header="N° DA" />
        <Column field="objet" header="Objet" />
        <Column header="Articles"><template #body="{ data }">{{ data.lignes.length }} ligne(s)</template></Column>
        <Column field="demandeurNom" header="Demandeur" />
        <Column header="Montant estimé"><template #body="{ data }">{{ formatMontantAr(amountOf(data)) }}</template></Column>
        <Column header="Date souhaitée"><template #body="{ data }">{{ formatDateIso(data.dateSouhaitee) }}</template></Column>
        <Column header="Statut"><template #body="{ data }"><Tag :value="statusLabel(data.statut)" :severity="statusSeverityFor(data.statut)" /></template></Column>
        <Column header="">
          <template #body="{ data }"><Button label="Voir la fiche" icon="pi pi-eye" size="small" text @click="openDetail(data)" /></template>
        </Column>
      </DataTable>
    </template>
  </section>
</template>

<style scoped>
.page { display: grid; gap: 1rem; }
.page-heading, .line-header, .dialog-actions, .action-bar { align-items: center; display: flex; flex-wrap: wrap; gap: 0.65rem; justify-content: space-between; }
.page-heading h1 { font-size: 1.4rem; margin: 0; }
.page-heading p, .line-header p, .muted, .integration-note { color: var(--p-text-muted-color); margin: 0.3rem 0 0; }
.breadcrumb { align-items: center; color: var(--p-text-muted-color); display: flex; gap: 0.25rem; }
.form-grid { display: grid; gap: 1rem; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.panel { background: var(--p-content-background); border: 1px solid var(--p-content-border-color); border-radius: 0.75rem; display: grid; gap: 1rem; padding: 1rem; }
.panel h2 { font-size: 1rem; margin: 0; }
label { display: grid; font-size: 0.85rem; gap: 0.35rem; }
label :deep(.p-inputtext), label :deep(.p-textarea) { width: 100%; }
.wide { grid-column: 1 / -1; }
.line-header { border-bottom: 1px solid var(--p-content-border-color); padding-bottom: 0.5rem; }
.line-header h2 { margin: 0; }
.integration-note { font-size: 0.8rem; }
.line-row { align-items: center; display: grid; gap: 0.65rem; grid-column: 1 / -1; grid-template-columns: 2fr 0.8fr 1.2fr 1fr auto; }
.line-row :deep(.p-inputtext), .line-row :deep(.p-inputnumber) { width: 100%; }
.line-total { font-size: 0.9rem; white-space: nowrap; }
.estimate-summary { align-items: center; background: var(--p-surface-50); border-radius: 0.5rem; display: flex; flex-wrap: wrap; gap: 0.75rem; justify-content: flex-end; padding: 0.85rem; }
.estimate-summary > span { margin-right: auto; }
.dialog-actions { justify-content: flex-end; }
.spacer { flex: 1; }
.action-bar { background: var(--p-content-background); border: 1px solid var(--p-content-border-color); border-radius: 0.65rem; padding: 0.75rem 1rem; }
.detail-grid { display: grid; gap: 1rem; grid-template-columns: minmax(0, 1.5fr) minmax(16rem, 1fr); }
.details { display: grid; gap: 0.65rem 1rem; grid-template-columns: minmax(9rem, 0.7fr) 2fr; margin: 0; }
.details dt { color: var(--p-text-muted-color); }
.details dd { margin: 0; }
.rejection { color: var(--p-red-600); }
.workflow, .history { margin: 0; padding-left: 1.35rem; }
.workflow { display: grid; gap: 0.55rem; }
.workflow li { color: var(--p-text-muted-color); padding-left: 0.2rem; }
.workflow li.complete { color: var(--p-green-700); }
.workflow li.current { color: var(--p-primary-color); font-weight: 700; }
.history { display: grid; gap: 0.6rem; }
@media (max-width: 760px) {
  .form-grid, .detail-grid { grid-template-columns: 1fr; }
  .line-row { grid-template-columns: 1fr 1fr; }
  .line-row > :first-child { grid-column: 1 / -1; }
  .details { grid-template-columns: 1fr; gap: 0.25rem; }
  .details dd { margin-bottom: 0.6rem; }
}
</style>
