<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Message from 'primevue/message';
import Tag from 'primevue/tag';
import type { UserRole } from '@/shared/types/common.types';
import { formatDateIso, formatDateTimeIso, formatMontantAr } from '@/shared/utils/formatters';
import { bonsCommandeApi } from '../api/bonsCommande.api';
import { demandesAchatApi } from '../api/demandesAchat.api';
import { facturesApi } from '../api/factures.api';
import { reclamationsApi } from '../api/reclamations.api';
import { receptionsApi } from '../api/receptions.api';
import { retoursApi } from '../api/retours.api';
import type { BcResponse } from '../types/bc.types';
import type { DemandeAchatModel } from '../types/mock.models';
import type { FactureResponse } from '../types/facture.types';
import type {
  BonRetourResponse,
  ReclamationResponse,
  ReceptionResponse
} from '../types/reception.types';
import { useAchatAction } from '../composables/useAchatAction';

const props = defineProps<{ role: UserRole; userId: number; initialBcId?: number }>();
const emit = defineEmits<{
  openDemande: [daId: number];
  openReception: [bcId: number];
  openFacture: [bcId: number];
  openReclamation: [bcId: number];
}>();
const { loading, error, run } = useAchatAction();
const commandes = ref<BcResponse[]>([]);
const demandes = ref<Record<number, DemandeAchatModel>>({});
const detail = ref<BcResponse>();
const demandeLiee = ref<DemandeAchatModel>();
const receptions = ref<ReceptionResponse[]>([]);
const bonsRetour = ref<BonRetourResponse[]>([]);
const factures = ref<FactureResponse[]>([]);
const reclamations = ref<ReclamationResponse[]>([]);

const quantiteCommandee = computed(
  () => detail.value?.lignes.reduce((sum, line) => sum + line.quantiteCommandee, 0) ?? 0
);
const quantiteRecue = computed(
  () => detail.value?.lignes.reduce((sum, line) => sum + line.quantiteRecue, 0) ?? 0
);
const quantiteRestante = computed(
  () => detail.value?.lignes.reduce((sum, line) => sum + line.resteALivrer, 0) ?? 0
);
const currentStep = computed(() => {
  if (!detail.value) return 0;
  return {
    LANCE: 1,
    PARTIELLEMENT_RECU: 2,
    RECEPTIONNE: 3,
    CLOTURE: 4
  }[detail.value.statut];
});
const steps = ['BC lancé', 'Livraison', 'Réception', 'Facturation', 'Paiement'];
const statusText = computed(() => {
  if (!detail.value) return '';
  return {
    LANCE: 'En attente de livraison',
    PARTIELLEMENT_RECU: 'Livraison partielle',
    RECEPTIONNE: 'Réceptionnée',
    CLOTURE: 'Clôturée'
  }[detail.value.statut];
});
const statusSeverity = computed(() => {
  if (!detail.value) return 'info';
  return detail.value.statut === 'RECEPTIONNE' || detail.value.statut === 'CLOTURE'
    ? 'success'
    : detail.value.statut === 'PARTIELLEMENT_RECU'
      ? 'warn'
      : 'info';
});
const existingInvoice = computed(() => factures.value[0]);
const totalRetours = computed(() => bonsRetour.value.length);

function quantityFor(
  commande: BcResponse,
  field: 'quantiteCommandee' | 'quantiteRecue' | 'resteALivrer'
): number {
  return commande.lignes.reduce((sum, line) => sum + line[field], 0);
}

async function loadList(): Promise<void> {
  const result = await run(() => bonsCommandeApi.lister());
  if (!result) return;
  commandes.value = result;
  const demandeIds = [...new Set(result.map((commande) => commande.daId))];
  const demandesResult = await run(() =>
    Promise.all(demandeIds.map((daId) => demandesAchatApi.getById(daId)))
  );
  if (demandesResult) {
    demandes.value = Object.fromEntries(demandesResult.map((demande) => [demande.id, demande]));
  }
}

async function loadDetail(bcId: number): Promise<void> {
  const result = await run(() =>
    Promise.all([
      bonsCommandeApi.getById(bcId),
      receptionsApi.listerParBonCommande(bcId),
      facturesApi.listerParBonCommande(bcId),
      reclamationsApi.listerParBonCommande(bcId)
    ])
  );
  if (!result) return;
  const [commande, receptionList, factureList, reclamationList] = result;
  detail.value = commande;
  demandeLiee.value = demandes.value[commande.daId] ?? await run(() => demandesAchatApi.getById(commande.daId));
  receptions.value = receptionList;
  factures.value = factureList;
  reclamations.value = reclamationList;
  const retourLists = await run(() =>
    Promise.all(receptionList.map((reception) => retoursApi.listerParReception(reception.id)))
  );
  if (retourLists) bonsRetour.value = retourLists.flat();
}

async function openDetail(commande: BcResponse): Promise<void> {
  detail.value = commande;
  await loadDetail(commande.id);
}

async function load(): Promise<void> {
  await loadList();
  if (props.initialBcId) {
    const commande = commandes.value.find((item) => item.id === props.initialBcId);
    if (commande) await openDetail(commande);
  } else {
    detail.value = undefined;
  }
}

function openRelatedDemand(): void {
  if (detail.value) emit('openDemande', detail.value.daId);
}

function openReception(): void {
  if (detail.value) emit('openReception', detail.value.id);
}

function openInvoice(): void {
  if (detail.value) emit('openFacture', detail.value.id);
}

function openClaim(): void {
  if (detail.value) emit('openReclamation', detail.value.id);
}

watch(() => props.initialBcId, load, { immediate: true });
</script>

<template>
  <section class="page">
    <Message v-if="error" severity="error" :closable="false">{{ error }}</Message>

    <template v-if="detail">
      <div class="breadcrumb">
        <Button label="Commandes" text @click="detail = undefined" /> › {{ detail.reference }}
      </div>
      <header class="page-heading">
        <div>
          <h1>{{ detail.reference }} · {{ demandeLiee?.objet ?? 'Bon de commande' }}</h1>
          <p>Fiche du bon de commande fournisseur</p>
        </div>
        <Tag :value="statusText" :severity="statusSeverity" />
        <span class="spacer"></span>
        <Button label="← Retour à la liste" severity="secondary" text @click="detail = undefined" />
      </header>

      <section class="action-bar">
        <strong>Actions</strong><span class="muted">· {{ role }}</span><span class="spacer"></span>
        <Button
          v-if="role === 'DEMANDEUR' || role === 'ACHAT'"
          label="Faire une réclamation"
          icon="pi pi-megaphone"
          severity="secondary"
          @click="openClaim"
        />
        <Button
          v-if="role === 'RECEPTIONNAIRE' && detail.statut !== 'RECEPTIONNE' && detail.statut !== 'CLOTURE'"
          label="Réceptionner"
          icon="pi pi-inbox"
          @click="openReception"
        />
        <Button
          v-if="role === 'FINANCE'"
          :label="existingInvoice ? `Voir la facture ${existingInvoice.numeroFactureFournisseur}` : 'Saisir la facture'"
          :icon="existingInvoice ? 'pi pi-eye' : 'pi pi-plus'"
          @click="openInvoice"
        />
        <span v-if="role !== 'DEMANDEUR' && role !== 'ACHAT' && role !== 'RECEPTIONNAIRE' && role !== 'FINANCE'" class="muted">
          Aucune action disponible pour ce rôle.
        </span>
      </section>

      <div class="detail-grid">
        <section class="panel">
          <h2>Informations du bon de commande</h2>
          <dl class="details">
            <dt>Objet</dt><dd>{{ demandeLiee?.objet ?? '—' }}</dd>
            <dt>Fournisseur</dt><dd>{{ detail.fournisseurNom }}</dd>
            <dt>Demande d’origine</dt>
            <dd>
              <Button v-if="demandeLiee" :label="demandeLiee.numero" link @click="openRelatedDemand" />
              <span v-else>DA-{{ detail.daId }}</span>
            </dd>
            <dt>Commandé / reçu</dt><dd>{{ quantiteCommandee }} / {{ quantiteRecue }} unité(s)</dd>
            <dt>Reste à livrer</dt><dd><strong>{{ quantiteRestante }} unité(s)</strong></dd>
            <dt>Montant total</dt><dd><strong>{{ formatMontantAr(detail.montantTotal) }}</strong></dd>
            <dt>Délai de paiement</dt><dd>{{ detail.delaiPaiementJours }} jours</dd>
            <dt>Engagement ferme</dt><dd>{{ detail.engagementFerme ? 'Oui — irréversible' : 'Non' }}</dd>
            <dt>Validé par</dt><dd>{{ detail.valideParNom }} ({{ detail.valideParRole }})</dd>
            <dt>Date de lancement</dt><dd>{{ formatDateTimeIso(detail.dateLancement) }}</dd>
            <dt>Motif de décision</dt><dd>{{ detail.motifDecision }}</dd>
            <dt>Bons de retour</dt><dd>{{ totalRetours }} document(s)</dd>
            <dt>Réclamations</dt><dd>{{ reclamations.length }} document(s)</dd>
          </dl>
        </section>
        <section class="panel">
          <h2>Avancement du dossier</h2>
          <ol class="workflow">
            <li v-for="(step, index) in steps" :key="step" :class="{ complete: index < currentStep, current: index === currentStep }">
              {{ step }}
            </li>
          </ol>
        </section>
      </div>

      <section class="panel">
        <h2>Lignes de commande ({{ detail.lignes.length }})</h2>
        <DataTable :value="detail.lignes" data-key="id" striped-rows responsive-layout="scroll">
          <Column field="articleLibelle" header="Article" />
          <Column header="Commandé"><template #body="{ data }">{{ data.quantiteCommandee }}</template></Column>
          <Column header="Reçu"><template #body="{ data }">{{ data.quantiteRecue }}</template></Column>
          <Column header="Reste à livrer"><template #body="{ data }">{{ data.resteALivrer }}</template></Column>
          <Column header="Prix unitaire"><template #body="{ data }">{{ formatMontantAr(data.prixUnitaire) }}</template></Column>
          <Column header="Montant"><template #body="{ data }">{{ formatMontantAr(data.montantLigne) }}</template></Column>
        </DataTable>
      </section>

      <div class="related-grid">
        <section class="panel">
          <div class="section-heading"><h2>Réceptions ({{ receptions.length }})</h2><Button v-if="role === 'RECEPTIONNAIRE' && quantiteRestante > 0" label="Réceptionner" size="small" text @click="openReception" /></div>
          <DataTable v-if="receptions.length" :value="receptions" data-key="id" responsive-layout="scroll">
            <Column field="referenceBr" header="BR" />
            <Column field="referenceBl" header="BL" />
            <Column header="État"><template #body="{ data }"><Tag :value="data.statut" :severity="data.statut === 'VALIDEE' ? 'success' : data.statut === 'ECART_SIGNALE' ? 'warn' : 'info'" /></template></Column>
            <Column header="Date"><template #body="{ data }">{{ formatDateIso(data.dateReception.slice(0, 10)) }}</template></Column>
          </DataTable>
          <p v-else class="muted">Aucune réception enregistrée.</p>
        </section>
        <section class="panel">
          <div class="section-heading"><h2>Factures ({{ factures.length }})</h2><Button v-if="role === 'FINANCE'" :label="existingInvoice ? 'Ouvrir les factures' : 'Saisir une facture'" size="small" text @click="openInvoice" /></div>
          <DataTable v-if="factures.length" :value="factures" data-key="id" responsive-layout="scroll">
            <Column field="numeroFactureFournisseur" header="N° fournisseur" />
            <Column header="Montant"><template #body="{ data }">{{ formatMontantAr(data.montantTotal) }}</template></Column>
            <Column header="Échéance"><template #body="{ data }">{{ formatDateIso(data.dateEcheancePaiement) }}</template></Column>
            <Column header="Statut"><template #body="{ data }"><Tag :value="data.statut" :severity="data.bloquee ? 'danger' : data.statut === 'PAYEE' ? 'success' : 'info'" /></template></Column>
          </DataTable>
          <p v-else class="muted">Aucune facture enregistrée pour cette commande.</p>
        </section>
        <section class="panel">
          <div class="section-heading"><h2>Réclamations ({{ reclamations.length }})</h2><Button v-if="role === 'DEMANDEUR' || role === 'ACHAT'" label="Nouvelle réclamation" size="small" text @click="openClaim" /></div>
          <DataTable v-if="reclamations.length" :value="reclamations" data-key="id" responsive-layout="scroll">
            <Column field="reference" header="Référence" />
            <Column header="Type"><template #body="{ data }">{{ data.typeReclamation.replaceAll('_', ' ') }}</template></Column>
            <Column header="Statut"><template #body="{ data }"><Tag :value="data.statut" :severity="data.statut === 'RESOLUE' ? 'success' : 'warn'" /></template></Column>
          </DataTable>
          <p v-else class="muted">Aucune réclamation enregistrée.</p>
        </section>
        <section class="panel">
          <h2>Bons de retour ({{ bonsRetour.length }})</h2>
          <DataTable v-if="bonsRetour.length" :value="bonsRetour" data-key="id" responsive-layout="scroll">
            <Column field="reference" header="Référence" />
            <Column field="referenceBr" header="Réception" />
            <Column header="Impact financier"><template #body="{ data }">{{ formatMontantAr(data.impactFinancier) }}</template></Column>
            <Column header="Statut"><template #body="{ data }"><Tag :value="data.statut" :severity="data.statut === 'VALIDE' ? 'success' : 'warn'" /></template></Column>
          </DataTable>
          <p v-else class="muted">Aucun bon de retour associé.</p>
        </section>
      </div>
    </template>

    <template v-else>
      <header class="page-heading">
        <div><h1>Bons de commande</h1><p>Engagements fournisseurs, fiches détaillées et avancement des livraisons.</p></div>
      </header>
      <DataTable :value="commandes" :loading="loading" data-key="id" striped-rows responsive-layout="scroll">
        <Column field="reference" header="N° BC" />
        <Column header="Objet"><template #body="{ data }">{{ demandes[data.daId]?.objet ?? '—' }}</template></Column>
        <Column field="fournisseurNom" header="Fournisseur" />
        <Column header="Commandé"><template #body="{ data }">{{ quantityFor(data, 'quantiteCommandee') }}</template></Column>
        <Column header="Reçu"><template #body="{ data }">{{ quantityFor(data, 'quantiteRecue') }}</template></Column>
        <Column header="Reste à livrer"><template #body="{ data }">{{ quantityFor(data, 'resteALivrer') }}</template></Column>
        <Column header="Montant"><template #body="{ data }">{{ formatMontantAr(data.montantTotal) }}</template></Column>
        <Column header="Statut"><template #body="{ data }">
          <Tag :value="data.statut === 'RECEPTIONNE' ? 'Réceptionnée' : data.statut === 'PARTIELLEMENT_RECU' ? 'Partielle' : data.statut === 'CLOTURE' ? 'Clôturée' : 'En attente'" :severity="data.statut === 'RECEPTIONNE' || data.statut === 'CLOTURE' ? 'success' : data.statut === 'PARTIELLEMENT_RECU' ? 'warn' : 'info'" />
        </template></Column>
        <Column header=""><template #body="{ data }"><Button label="Voir la fiche" icon="pi pi-eye" size="small" @click="openDetail(data)" /></template></Column>
      </DataTable>
      <Message v-if="!commandes.length && !loading" severity="info" :closable="false">Aucun bon de commande disponible.</Message>
    </template>
  </section>
</template>

<style scoped>
.page { display: grid; gap: 1rem; }
.page-heading, .section-heading, .action-bar { align-items: center; display: flex; flex-wrap: wrap; gap: 0.65rem; justify-content: space-between; }
.page-heading h1 { font-size: 1.4rem; margin: 0; }
.page-heading p, .muted { color: var(--p-text-muted-color); margin: 0.3rem 0 0; }
.breadcrumb { align-items: center; color: var(--p-text-muted-color); display: flex; gap: 0.25rem; }
.spacer { flex: 1; }
.action-bar { background: var(--p-content-background); border: 1px solid var(--p-content-border-color); border-radius: 0.65rem; padding: 0.75rem 1rem; }
.detail-grid { display: grid; gap: 1rem; grid-template-columns: minmax(0, 1.6fr) minmax(16rem, 1fr); }
.related-grid { display: grid; gap: 1rem; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.panel { align-content: start; background: var(--p-content-background); border: 1px solid var(--p-content-border-color); border-radius: 0.75rem; display: grid; gap: 0.85rem; min-width: 0; padding: 1rem; }
.panel h2 { font-size: 1rem; margin: 0; }
.details { display: grid; gap: 0.65rem 1rem; grid-template-columns: minmax(9rem, 0.7fr) 2fr; margin: 0; }
.details dt { color: var(--p-text-muted-color); }
.details dd { margin: 0; }
.workflow { display: grid; gap: 0.65rem; margin: 0; padding-left: 1.35rem; }
.workflow li { color: var(--p-text-muted-color); }
.workflow li.complete { color: var(--p-green-700); }
.workflow li.current { color: var(--p-primary-color); font-weight: 700; }
.section-heading h2 { margin: 0; }
@media (max-width: 850px) { .detail-grid, .related-grid { grid-template-columns: 1fr; } }
@media (max-width: 600px) { .details { grid-template-columns: 1fr; gap: 0.25rem; } .details dd { margin-bottom: 0.5rem; } }
</style>
