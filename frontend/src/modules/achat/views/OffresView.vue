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
import type { UserRole } from '@/shared/types/common.types';
import { formatDateIso, formatMontantAr } from '@/shared/utils/formatters';
import { arbitrageApi } from '../api/arbitrage.api';
import { demandesAchatApi } from '../api/demandesAchat.api';
import { proformasApi } from '../api/proformas.api';
import type { DemandeAchatModel } from '../types/mock.models';
import type { ComparaisonProformaResponse, CritereArbitrageDg, ProformaOffreResponse } from '../types/proforma.types';
import { useAchatAction } from '../composables/useAchatAction';

const props = defineProps<{ role: UserRole; userId: number; initialDaId?: number }>();
const emit = defineEmits<{ openDemande: [daId: number] }>();
const { loading, error, run } = useAchatAction();
const demandes = ref<DemandeAchatModel[]>([]);
const comparaisonParDemande = ref<Record<number, { offres: number; avis: number }>>({});
const comparaison = ref<ComparaisonProformaResponse>();
const selectedDaId = ref<number>();
const selectedOfferId = ref<number>();
const critereDg = ref<CritereArbitrageDg>('PRIX');
const showSystemSuggestion = ref(false);
const motifDecision = ref('');
const budgetDisponible = ref(true);
const budgetCommentaire = ref('');
const proformaDialogVisible = ref(false);
const reasonDialogVisible = ref(false);
const reasonAction = ref<'suggestion' | 'decision'>('suggestion');
const raison = ref('');
const request = reactive({
  fournisseurNom: '',
  prixTotal: 0,
  delaiLivraisonJours: 0,
  delaiPaiementJours: 0
});

const activeDemande = computed(() => demandes.value.find((item) => item.id === selectedDaId.value));
const eligibleDemandes = computed(() =>
  demandes.value.filter((item) => ['PROFORMA_A_SAISIR', 'CHOIX_EN_COURS'].includes(item.statut))
);
const montantEstime = computed(
  () => activeDemande.value?.lignes.reduce((sum, line) => sum + line.quantite * line.prixUnitaireEstime, 0) ?? 0
);
const canGiveSuggestion = computed(() => ['ACHAT', 'FINANCE', 'DEMANDEUR'].includes(props.role));
const canSelectReference = computed(() =>
  ['ACHAT', 'FINANCE', 'DEMANDEUR'].includes(props.role) || canMakeFinalDecision.value
);
const suggestionRole = computed(() => props.role as 'ACHAT' | 'FINANCE' | 'DEMANDEUR');
const selectedOffer = computed(() =>
  comparaison.value?.offres.find((offer) => offer.id === selectedOfferId.value)
);
const finalDecisionRole = computed<'DG' | 'FINANCE'>(() =>
  montantEstime.value > (comparaison.value?.seuilDgMontant ?? 100_000) ? 'DG' : 'FINANCE'
);
const canMakeFinalDecision = computed(() => props.role === finalDecisionRole.value);
const criterionOptions: Array<{ label: string; value: CritereArbitrageDg }> = [
  { label: 'Prix total le plus bas', value: 'PRIX' },
  { label: 'Délai de livraison le plus court', value: 'DELAI_LIVRAISON' },
  { label: 'Délai de paiement le plus long', value: 'DELAI_PAIEMENT' }
];
const decisionCircuit = computed(() =>
  montantEstime.value > (comparaison.value?.seuilDgMontant ?? 100_000)
    ? 'DG (> 100 000 Ar)'
    : 'Finance (≤ 100 000 Ar)'
);

function amountOf(demande: DemandeAchatModel): number {
  return demande.lignes.reduce((sum, line) => sum + line.quantite * line.prixUnitaireEstime, 0);
}

async function load(): Promise<void> {
  const result = await run(() => demandesAchatApi.lister(props.role, props.userId));
  if (!result) return;
  demandes.value = result.filter((item) => ['PROFORMA_A_SAISIR', 'CHOIX_EN_COURS'].includes(item.statut));
  const summaries = await run(() =>
    Promise.all(
      demandes.value.map(async (demande) => {
        const resume = await arbitrageApi.comparerOffres(demande.id, undefined, props.role);
        return [demande.id, { offres: resume.offres.length, avis: resume.suggestions.length }] as const;
      })
    )
  );
  if (summaries) comparaisonParDemande.value = Object.fromEntries(summaries);
  if (selectedDaId.value && !demandes.value.some((item) => item.id === selectedDaId.value)) {
    selectedDaId.value = undefined;
    comparaison.value = undefined;
  }
}

async function loadComparison(): Promise<void> {
  if (!selectedDaId.value) {
    comparaison.value = undefined;
    return;
  }
  comparaison.value = await run(() =>
    arbitrageApi.comparerOffres(
      selectedDaId.value!,
      props.role === 'DG' && showSystemSuggestion.value ? critereDg.value : undefined,
      props.role
    )
  );
  if (comparaison.value) {
    comparaisonParDemande.value = {
      ...comparaisonParDemande.value,
      [comparaison.value.daId]: {
        offres: comparaison.value.offres.length,
        avis: comparaison.value.suggestions.length
      }
    };
  }
  if (!comparaison.value?.offres.some((offer) => offer.id === selectedOfferId.value)) {
    selectedOfferId.value = undefined;
  }
}

function openProformaDialog(): void {
  request.fournisseurNom = '';
  request.prixTotal = 0;
  request.delaiLivraisonJours = 0;
  request.delaiPaiementJours = 0;
  proformaDialogVisible.value = true;
}

async function createOffer(): Promise<void> {
  if (!selectedDaId.value) return;
  const created = await run(() =>
    proformasApi.creer({
      daId: selectedDaId.value!,
      fournisseurNom: request.fournisseurNom,
      prixTotal: request.prixTotal,
      delaiLivraisonJours: request.delaiLivraisonJours,
      delaiPaiementJours: request.delaiPaiementJours
    })
  );
  if (!created) return;
  proformaDialogVisible.value = false;
  await loadComparison();
}

async function deleteOffer(offer: ProformaOffreResponse): Promise<void> {
  if (!selectedDaId.value) return;
  await run(() => proformasApi.supprimer(offer.id));
  if (error.value) return;
  await loadComparison();
}

async function closeOfferInput(): Promise<void> {
  if (!selectedDaId.value) return;
  const quorumReached = await run(() => proformasApi.cloturerSaisie(selectedDaId.value!));
  if (quorumReached) {
    await load();
    await loadComparison();
  } else if (quorumReached === false) {
    error.value = 'Le quorum exige trois fournisseurs distincts avant la comparaison.';
  }
}

async function saveBudget(): Promise<void> {
  if (!selectedDaId.value) return;
  await run(() =>
    arbitrageApi.confirmerBudget(selectedDaId.value!, budgetDisponible.value, budgetCommentaire.value)
  );
  if (error.value) return;
  await loadComparison();
}

function openReasonDialog(action: 'suggestion' | 'decision'): void {
  if (!selectedOfferId.value) {
    error.value = 'Sélectionnez une offre de référence avant de continuer.';
    return;
  }
  reasonAction.value = action;
  raison.value = '';
  reasonDialogVisible.value = true;
}

async function confirmReason(): Promise<void> {
  if (!selectedDaId.value || !selectedOfferId.value || !raison.value.trim()) {
    error.value = 'La raison est obligatoire.';
    return;
  }

  if (reasonAction.value === 'suggestion') {
    const saved = await run(() =>
      arbitrageApi.enregistrerSuggestion(
        {
          daId: selectedDaId.value!,
          proformaId: selectedOfferId.value!,
          roleAvis: suggestionRole.value,
          raison: raison.value.trim()
        },
        props.role === 'DEMANDEUR' ? `Demandeur ${props.userId}` : `Service ${props.role}`
      )
    );
    if (!saved) return;
    reasonDialogVisible.value = false;
    await loadComparison();
    return;
  }

  const bc = await run(() =>
    arbitrageApi.choisirEtLancer(
      {
        daId: selectedDaId.value!,
        proformaId: selectedOfferId.value!,
        critereDg: props.role === 'DG' ? critereDg.value : undefined,
        motifDecision: raison.value.trim()
      },
      props.role === 'DG' ? 'Direction Générale' : 'Finance',
      props.role
    )
  );
  if (bc) {
    reasonDialogVisible.value = false;
    await load();
  }
}

function showSystemRecommendation(): void {
  showSystemSuggestion.value = true;
  void loadComparison();
}

function getMetric(offer: ProformaOffreResponse, metric: 'prix' | 'livraison' | 'paiement'): number {
  if (metric === 'prix') return offer.montantTotal;
  if (metric === 'livraison') return offer.delaiLivraisonJours;
  return offer.delaiPaiementJours;
}

function deltaLabel(offer: ProformaOffreResponse, metric: 'prix' | 'livraison' | 'paiement'): string {
  const reference = selectedOffer.value;
  if (!reference) return '';
  if (offer.id === reference.id) return '· référence';
  const delta = getMetric(offer, metric) - getMetric(reference, metric);
  if (delta === 0) return '· identique';
  const sign = delta > 0 ? '+' : '−';
  const value = Math.abs(delta);
  const suffix = metric === 'prix' ? ` ${formatMontantAr(value)}` : ` ${value} j`;
  const percentage = metric === 'prix' && reference.montantTotal > 0
    ? ` (${Math.round((value / reference.montantTotal) * 100)} %)`
    : '';
  return `· ${sign}${suffix}${percentage}`;
}

function isBetterThanReference(
  offer: ProformaOffreResponse,
  metric: 'prix' | 'livraison' | 'paiement'
): boolean {
  const reference = selectedOffer.value;
  if (!reference || offer.id === reference.id) return false;
  const delta = getMetric(offer, metric) - getMetric(reference, metric);
  return metric === 'paiement' ? delta > 0 : delta < 0;
}

function isWorseThanReference(
  offer: ProformaOffreResponse,
  metric: 'prix' | 'livraison' | 'paiement'
): boolean {
  const reference = selectedOffer.value;
  if (!reference || offer.id === reference.id) return false;
  const delta = getMetric(offer, metric) - getMetric(reference, metric);
  return metric === 'paiement' ? delta < 0 : delta > 0;
}

function isOptimal(offer: ProformaOffreResponse, metric: 'prix' | 'livraison' | 'paiement'): boolean {
  const offers = comparaison.value?.offres ?? [];
  if (!offers.length) return false;
  const values = offers.map((item) => getMetric(item, metric));
  const best = metric === 'paiement' ? Math.max(...values) : Math.min(...values);
  return getMetric(offer, metric) === best;
}

function optimalityGap(offer: ProformaOffreResponse, metric: 'prix' | 'livraison' | 'paiement'): string {
  const offers = comparaison.value?.offres ?? [];
  if (!offers.length || isOptimal(offer, metric)) return '';
  const values = offers.map((item) => getMetric(item, metric));
  const best = metric === 'paiement' ? Math.max(...values) : Math.min(...values);
  const difference = Math.abs(best - getMetric(offer, metric));
  return metric === 'prix' ? formatMontantAr(difference) : `${difference} j`;
}

const optimalCriteria = computed(() => {
  if (!selectedOffer.value) return [];
  return [
    { key: 'prix' as const, label: 'Prix' },
    { key: 'livraison' as const, label: 'Livraison' },
    { key: 'paiement' as const, label: 'Paiement' }
  ].map((criterion) => ({
    ...criterion,
    optimal: isOptimal(selectedOffer.value!, criterion.key),
    gap: optimalityGap(selectedOffer.value!, criterion.key)
  }));
});
const optimalCount = computed(() => optimalCriteria.value.filter((criterion) => criterion.optimal).length);

watch(
  selectedDaId,
  (daId, previousId) => {
    if (daId !== previousId) {
      selectedOfferId.value = undefined;
      showSystemSuggestion.value = false;
    }
    void loadComparison();
  }
);
watch(critereDg, () => {
  showSystemSuggestion.value = false;
  if (props.role === 'DG') void loadComparison();
});
watch(
  () => [props.role, props.userId],
  async () => {
    await load();
    if (props.initialDaId && eligibleDemandes.value.some((item) => item.id === props.initialDaId)) {
      selectedDaId.value = props.initialDaId;
    }
  },
  { immediate: true }
);
watch(
  () => props.initialDaId,
  (daId) => {
    if (daId && eligibleDemandes.value.some((item) => item.id === daId)) selectedDaId.value = daId;
  }
);
</script>

<template>
  <section class="page">
    <Message v-if="error" severity="error" :closable="false">{{ error }}</Message>

    <template v-if="!activeDemande">
      <header class="page-heading">
        <div>
          <h1>Comparaison des offres</h1>
          <p>Demandes en consultation des fournisseurs ou en attente de choix. Ouvrez une demande pour comparer ses pro-forma.</p>
        </div>
      </header>
      <DataTable :value="eligibleDemandes" :loading="loading" data-key="id" striped-rows responsive-layout="scroll">
        <Column field="numero" header="N° DA" />
        <Column field="objet" header="Objet" />
        <Column header="Lignes"><template #body="{ data }">{{ data.lignes.length }} article(s)</template></Column>
        <Column field="demandeurNom" header="Demandeur" />
        <Column header="Montant estimé"><template #body="{ data }">{{ formatMontantAr(amountOf(data)) }}</template></Column>
        <Column header="Pro-forma"><template #body="{ data }"><strong>{{ comparaisonParDemande[data.id]?.offres ?? 0 }}</strong> saisi(s) <span v-if="(comparaisonParDemande[data.id]?.offres ?? 0) < 3" class="muted">· 3 min.</span></template></Column>
        <Column header="Avis"><template #body="{ data }">{{ data.statut === 'CHOIX_EN_COURS' ? `${comparaisonParDemande[data.id]?.avis ?? 0} / 3` : '—' }}</template></Column>
        <Column header="Décision"><template #body="{ data }">{{ amountOf(data) > 100_000 ? 'DG' : 'Finance' }}</template></Column>
        <Column header="Statut"><template #body="{ data }"><Tag :value="data.statut === 'CHOIX_EN_COURS' ? 'Choix en cours' : 'Consultation fournisseur'" :severity="data.statut === 'CHOIX_EN_COURS' ? 'success' : 'warn'" /></template></Column>
        <Column header=""><template #body="{ data }"><Button label="Ouvrir" icon="pi pi-arrow-right" size="small" @click="selectedDaId = data.id" /></template></Column>
      </DataTable>
      <Message v-if="!eligibleDemandes.length && !loading" severity="info" :closable="false">Aucune demande à comparer.</Message>
    </template>

    <template v-else>
      <div class="breadcrumb">
        <Button label="Comparaison des offres" text @click="selectedDaId = undefined" /> › {{ activeDemande.numero }}
      </div>
      <header class="page-heading">
        <div>
          <h1>{{ activeDemande.numero }} · {{ activeDemande.objet }}</h1>
          <p>Comparaison détaillée des pro-forma par fournisseur et par critère.</p>
        </div>
        <Tag :value="activeDemande.statut === 'CHOIX_EN_COURS' ? 'Choix en cours' : 'Pro-forma à saisir'" :severity="activeDemande.statut === 'CHOIX_EN_COURS' ? 'success' : 'warn'" />
        <span class="spacer"></span>
        <Button label="Fiche de la demande" icon="pi pi-file" severity="secondary" text @click="emit('openDemande', activeDemande.id)" />
        <Button label="← Retour à la liste" severity="secondary" text @click="selectedDaId = undefined" />
      </header>

      <section class="panel">
        <dl class="demand-summary">
          <dt>Demandeur</dt><dd>{{ activeDemande.demandeurNom }}</dd>
          <dt>Montant estimé</dt><dd><strong>{{ formatMontantAr(montantEstime) }}</strong></dd>
          <dt>Articles / quantité</dt><dd>{{ activeDemande.lignes.length }} ligne(s) · {{ activeDemande.lignes.reduce((sum, line) => sum + line.quantite, 0) }} unité(s)</dd>
          <dt>Date souhaitée</dt><dd>{{ formatDateIso(activeDemande.dateSouhaitee) }}</dd>
          <dt>Centre de coût</dt><dd>{{ activeDemande.centreCout }}</dd>
          <dt>Décision</dt><dd>{{ decisionCircuit }}</dd>
        </dl>
      </section>

      <section v-if="activeDemande.statut === 'PROFORMA_A_SAISIR'" class="panel">
        <div class="section-heading">
          <div><h2>Pro-forma</h2><p>{{ comparaison?.offres.length ?? 0 }} saisi(s) sur 3 minimum</p></div>
          <template v-if="role === 'ACHAT'">
            <Button label="Saisir un pro-forma" icon="pi pi-plus" @click="openProformaDialog" />
            <Button label="Valider et passer au choix" icon="pi pi-check" severity="success" :disabled="(comparaison?.offres.length ?? 0) < 3" :loading="loading" @click="closeOfferInput" />
          </template>
        </div>
        <div v-if="role === 'ACHAT' && comparaison?.offres.length" class="offer-grid">
          <article v-for="(offer, index) in comparaison.offres" :key="offer.id" class="offer-card">
            <div class="offer-heading"><div><h3>{{ offer.fournisseurNom }}</h3><span>Pro-forma {{ index + 1 }}</span></div>
              <Button icon="pi pi-trash" severity="danger" text rounded :aria-label="`Supprimer le pro-forma de ${offer.fournisseurNom}`" :loading="loading" @click="deleteOffer(offer)" />
            </div>
            <dl class="offer-metrics">
              <dt>Prix total</dt><dd>{{ formatMontantAr(offer.montantTotal) }}</dd>
              <dt>Livraison</dt><dd>{{ offer.delaiLivraisonJours }} j</dd>
              <dt>Paiement</dt><dd>{{ offer.delaiPaiementJours }} j</dd>
            </dl>
          </article>
        </div>
        <p v-else-if="role === 'ACHAT'" class="muted">Aucun pro-forma saisi. Ajoutez les offres reçues des fournisseurs.</p>
        <Message v-if="role !== 'ACHAT'" severity="info" :closable="false">En attente des pro-forma du Service Achat.</Message>
      </section>

      <template v-if="activeDemande.statut === 'CHOIX_EN_COURS'">
        <section class="action-bar">
          <strong>Actions</strong><span class="muted">· {{ role }}</span><span class="spacer"></span>
          <template v-if="canSelectReference">
            <span class="muted">Sélectionnez une offre de référence, puis :</span>
            <Button v-if="canGiveSuggestion" :label="role === 'DEMANDEUR' ? 'Enregistrer ma sélection' : 'Enregistrer ma suggestion'" severity="secondary" :disabled="!selectedOfferId" @click="openReasonDialog('suggestion')" />
            <Button v-if="canMakeFinalDecision" label="Valider le choix et lancer le BC" icon="pi pi-check" :disabled="!selectedOfferId || !comparaison?.budgetConfirmeFinance" @click="openReasonDialog('decision')" />
          </template>
          <span v-else class="muted">Lecture seule pour ce rôle.</span>
        </section>

        <section class="panel">
          <div class="section-heading">
            <div><h2>Comparaison des pro-forma</h2><p>{{ comparaison?.offres.length ?? 0 }} fournisseurs distincts</p></div>
            <label v-if="role === 'DG' && montantEstime > 100_000" class="criterion-select">
              Critère d’aide à la décision
              <Select v-model="critereDg" :options="criterionOptions" option-label="label" option-value="value" aria-label="Critère d’aide à la décision DG" />
            </label>
          </div>
          <p v-if="canSelectReference" class="muted">
            Cliquez sur une offre pour la prendre comme référence : les autres afficheront leurs écarts de prix, de livraison et de paiement.
          </p>
          <div v-if="comparaison?.offres.length" class="offer-grid">
            <article
              v-for="(offer, index) in comparaison.offres"
              :key="offer.id"
              class="offer-card"
              :class="{ 'is-reference': selectedOfferId === offer.id }"
            >
              <div class="offer-heading">
                <label v-if="canSelectReference" class="offer-choice">
                  <input type="radio" name="offer-reference" :checked="selectedOfferId === offer.id" @change="selectedOfferId = offer.id" />
                  <span><strong>{{ offer.fournisseurNom }}</strong><small>Pro-forma {{ index + 1 }}</small></span>
                </label>
                <div v-else><h3>{{ offer.fournisseurNom }}</h3><span>Pro-forma {{ index + 1 }}</span></div>
                <Tag v-if="selectedOfferId === offer.id" value="Référence" severity="info" />
              </div>
              <dl class="offer-metrics">
                <dt>Prix total</dt>
                <dd>{{ formatMontantAr(offer.montantTotal) }} <small v-if="selectedOfferId" :class="{ better: isBetterThanReference(offer, 'prix'), worse: isWorseThanReference(offer, 'prix') }">{{ deltaLabel(offer, 'prix') }}</small></dd>
                <dt>Livraison</dt>
                <dd>{{ offer.delaiLivraisonJours }} j <small v-if="selectedOfferId" :class="{ better: isBetterThanReference(offer, 'livraison'), worse: isWorseThanReference(offer, 'livraison') }">{{ deltaLabel(offer, 'livraison') }}</small></dd>
                <dt>Paiement</dt>
                <dd>{{ offer.delaiPaiementJours }} j <small v-if="selectedOfferId" :class="{ better: isBetterThanReference(offer, 'paiement'), worse: isWorseThanReference(offer, 'paiement') }">{{ deltaLabel(offer, 'paiement') }}</small></dd>
              </dl>
              <div class="offer-badges">
                <Tag
                  v-for="suggestion in comparaison.suggestions.filter((item) => item.proformaId === offer.id)"
                  :key="`${suggestion.roleAvis}-${suggestion.proformaId}`"
                  :value="suggestion.roleAvis === 'ACHAT' ? 'Suggestion Achat' : suggestion.roleAvis === 'FINANCE' ? 'Suggestion Finance' : 'Choix du demandeur'"
                  severity="info"
                />
                <Tag v-if="comparaison.suggestionSystemeDg?.proformaSuggereId === offer.id" value="Suggestion du système" severity="success" />
              </div>
              <div v-if="selectedOfferId === offer.id" class="optimality">
                <strong>{{ optimalCount }} / 3 critères optimaux</strong>
                <span v-for="criterion in optimalCriteria" :key="criterion.key" :class="criterion.optimal ? 'optimal' : 'possible'">
                  {{ criterion.optimal ? '✓' : '•' }} {{ criterion.label }} {{ criterion.optimal ? 'optimal' : `possible : ${criterion.gap}` }}
                </span>
              </div>
            </article>
          </div>
          <Message v-else severity="warn" :closable="false">Aucune pro-forma enregistrée pour cette demande.</Message>
          <Message v-if="role === 'DG' && montantEstime <= 100_000" severity="info" :closable="false">Montant ≤ 100 000 Ar : le choix est géré par la Finance.</Message>
          <Message v-if="role === 'FINANCE' && montantEstime > 100_000" severity="info" :closable="false">Montant > 100 000 Ar : la Finance suggère, le DG choisit.</Message>
          <Message v-if="comparaison && comparaison.offres.length < 3" severity="warn" :closable="false">La comparaison exige au moins trois fournisseurs distincts.</Message>
          <section v-if="role === 'DG' && montantEstime > 100_000" class="system-box">
            <Button :label="showSystemSuggestion ? 'Actualiser la suggestion du système' : 'Voir la suggestion du système'" icon="pi pi-sparkles" severity="secondary" :loading="loading" @click="showSystemRecommendation" />
            <p v-if="showSystemSuggestion && comparaison?.suggestionSystemeDg">
              {{ comparaison.suggestionSystemeDg.fournisseurSuggereNom }} — {{ comparaison.suggestionSystemeDg.justificationRegle }}
            </p>
          </section>
          <section v-if="comparaison?.suggestions.length" class="suggestion-list">
            <h3>Raisons indiquées</h3>
            <p v-for="suggestion in comparaison.suggestions" :key="`${suggestion.roleAvis}-${suggestion.proformaId}`">
              {{ suggestion.roleAvis === 'ACHAT' ? 'Achat' : suggestion.roleAvis === 'FINANCE' ? 'Finance' : 'Demandeur' }} : {{ suggestion.raison }}
            </p>
          </section>
        </section>

        <section v-if="role === 'FINANCE'" class="panel">
          <h2>Disponibilité budgétaire</h2>
          <div class="budget-form">
            <Select v-model="budgetDisponible" :options="[{ label: 'Disponible', value: true }, { label: 'Indisponible', value: false }]" option-label="label" option-value="value" />
            <InputText v-model="budgetCommentaire" placeholder="Commentaire Finance (facultatif)" />
            <Button label="Confirmer" :loading="loading" @click="saveBudget" />
          </div>
          <p v-if="comparaison" class="muted">État : {{ comparaison.budgetConfirmeFinance ? 'budget confirmé' : 'budget non confirmé' }}</p>
        </section>
      </template>

      <section class="panel">
        <h2>Détail des articles demandés ({{ activeDemande.lignes.length }})</h2>
        <DataTable :value="activeDemande.lignes" data-key="id" striped-rows responsive-layout="scroll">
          <Column field="designation" header="Article" />
          <Column field="quantite" header="Quantité" />
          <Column header="Prix unitaire estimé"><template #body="{ data }">{{ formatMontantAr(data.prixUnitaireEstime) }}</template></Column>
          <Column header="Sous-total estimé"><template #body="{ data }">{{ formatMontantAr(data.quantite * data.prixUnitaireEstime) }}</template></Column>
        </DataTable>
      </section>
    </template>

    <Dialog v-model:visible="proformaDialogVisible" modal header="Saisir un pro-forma" :style="{ width: 'min(38rem, 96vw)' }">
      <form class="dialog-form" @submit.prevent="createOffer">
        <label>Fournisseur<InputText v-model="request.fournisseurNom" required /></label>
        <label>Prix total global (Ar)<InputNumber v-model="request.prixTotal" :min="1" mode="currency" currency="MGA" locale="fr-MG" required /></label>
        <div class="two-fields">
          <label>Délai de livraison (jours)<InputNumber v-model="request.delaiLivraisonJours" :min="0" :max-fraction-digits="0" required /></label>
          <label>Délai de paiement (jours)<InputNumber v-model="request.delaiPaiementJours" :min="0" :max-fraction-digits="0" required /></label>
        </div>
        <footer class="dialog-actions">
          <Button type="button" label="Annuler" severity="secondary" text @click="proformaDialogVisible = false" />
          <Button type="submit" label="Ajouter le pro-forma" :loading="loading" />
        </footer>
      </form>
    </Dialog>

    <Dialog v-model:visible="reasonDialogVisible" modal :header="reasonAction === 'decision' ? 'Valider le choix' : 'Enregistrer la suggestion'" :style="{ width: 'min(36rem, 96vw)' }">
      <label>{{ role === 'DEMANDEUR' && reasonAction === 'suggestion' ? 'Raison (selon le délai dont vous avez besoin)' : 'Raison du choix (obligatoire)' }}
        <Textarea v-model="raison" rows="3" autofocus />
      </label>
      <footer class="dialog-actions">
        <Button label="Annuler" severity="secondary" text @click="reasonDialogVisible = false" />
        <Button label="Confirmer" :loading="loading" :disabled="!raison.trim()" @click="confirmReason" />
      </footer>
    </Dialog>
  </section>
</template>

<style scoped>
.page { display: grid; gap: 1rem; }
.page-heading, .section-heading, .offer-heading, .action-bar, .dialog-actions, .budget-form { align-items: center; display: flex; flex-wrap: wrap; gap: 0.75rem; justify-content: space-between; }
.page-heading h1 { font-size: 1.4rem; margin: 0; }
.page-heading p, .section-heading p, .muted { color: var(--p-text-muted-color); margin: 0.3rem 0 0; }
.breadcrumb { align-items: center; color: var(--p-text-muted-color); display: flex; gap: 0.25rem; }
.spacer { flex: 1; }
.panel { background: var(--p-content-background); border: 1px solid var(--p-content-border-color); border-radius: 0.75rem; display: grid; gap: 1rem; padding: 1rem; }
.panel h2 { font-size: 1rem; margin: 0; }
.panel h3 { font-size: 0.95rem; margin: 0; }
.section-heading > div { display: grid; gap: 0.25rem; }
.demand-summary { display: grid; gap: 0.6rem 1rem; grid-template-columns: minmax(9rem, 0.7fr) 2fr; margin: 0; }
.demand-summary dt { color: var(--p-text-muted-color); }
.demand-summary dd { margin: 0; }
.offer-grid { display: grid; gap: 0.9rem; grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr)); }
.offer-card { align-content: start; background: var(--p-content-background); border: 1px solid var(--p-content-border-color); border-radius: 0.65rem; display: grid; gap: 0.8rem; padding: 1rem; }
.offer-card.is-reference { border-color: var(--p-primary-color); box-shadow: 0 0 0 1px var(--p-primary-color); }
.offer-heading { align-items: flex-start; }
.offer-heading > div, .offer-choice span { display: grid; gap: 0.25rem; }
.offer-heading span, .offer-choice small { color: var(--p-text-muted-color); font-size: 0.8rem; }
.offer-choice { align-items: center; cursor: pointer; display: flex; gap: 0.7rem; }
.offer-choice input { accent-color: var(--p-primary-color); height: 1rem; width: 1rem; }
.offer-metrics { display: grid; gap: 0.5rem 0.75rem; grid-template-columns: minmax(5rem, 0.7fr) 1.4fr; margin: 0; }
.offer-metrics dt { color: var(--p-text-muted-color); }
.offer-metrics dd { margin: 0; }
.offer-metrics small { display: block; font-size: 0.75rem; }
.better, .optimal { color: var(--p-green-700); }
.worse { color: var(--p-red-600); }
.offer-badges, .optimality { display: flex; flex-wrap: wrap; gap: 0.45rem; }
.optimality { border-top: 1px solid var(--p-content-border-color); padding-top: 0.75rem; }
.optimality strong { flex-basis: 100%; }
.optimality span { font-size: 0.8rem; }
.possible { color: var(--p-orange-700); }
.action-bar { background: var(--p-content-background); border: 1px solid var(--p-content-border-color); border-radius: 0.65rem; padding: 0.75rem 1rem; }
.criterion-select { align-items: center; display: flex; gap: 0.6rem; }
.system-box { border-top: 1px solid var(--p-content-border-color); display: grid; gap: 0.5rem; padding-top: 0.75rem; }
.system-box p, .suggestion-list p { margin: 0.2rem 0 0; }
.suggestion-list { border-top: 1px solid var(--p-content-border-color); display: grid; gap: 0.4rem; padding-top: 0.75rem; }
.suggestion-list h3 { margin: 0; }
.budget-form { justify-content: flex-start; }
.budget-form :deep(.p-inputtext) { min-width: 15rem; }
.dialog-form, .two-fields { display: grid; gap: 1rem; }
.two-fields { grid-template-columns: 1fr 1fr; }
label { display: grid; font-size: 0.85rem; gap: 0.35rem; }
label :deep(.p-inputtext), label :deep(.p-inputnumber), label :deep(.p-textarea) { width: 100%; }
.dialog-actions { justify-content: flex-end; }
@media (max-width: 700px) {
  .demand-summary, .two-fields { grid-template-columns: 1fr; gap: 0.25rem; }
  .demand-summary dd { margin-bottom: 0.5rem; }
  .criterion-select, .budget-form { align-items: stretch; flex-direction: column; }
}
</style>
