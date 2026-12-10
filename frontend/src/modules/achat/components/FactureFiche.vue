<script setup lang="ts">
import { computed } from 'vue';
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Message from 'primevue/message';
import Tag from 'primevue/tag';
import { formatDateIso, formatDateTimeIso, formatMontantAr } from '@/shared/utils/formatters';
import type { UserRole } from '@/shared/types/common.types';
import type { BcResponse } from '../types/bc.types';
import type { FactureResponse, PaiementResponse } from '../types/facture.types';
import type { ReceptionResponse } from '../types/reception.types';

const props = defineProps<{
  facture: FactureResponse;
  commande?: BcResponse;
  receptions: ReceptionResponse[];
  paiements: PaiementResponse[];
  role: UserRole;
  loading: boolean;
}>();
const emit = defineEmits<{
  reevaluate: [facture: FactureResponse];
  openPayments: [facture: FactureResponse];
  openCommande: [bcId: number];
}>();

const statusLabel = computed(() => {
  if (props.facture.statut === 'BLOQUEE') return 'Bloquée';
  if (props.facture.statut === 'PAYEE') return 'Payée';
  return 'Validée — paiement en attente';
});
const statusSeverity = computed(() => {
  if (props.facture.statut === 'BLOQUEE') return 'danger';
  if (props.facture.statut === 'PAYEE') return 'success';
  return 'info';
});
const isFinance = computed(() => props.role === 'FINANCE');
const paidAmount = computed(() =>
  props.paiements
    .filter((payment) => payment.statut === 'EXECUTE')
    .reduce((total, payment) => total + payment.montantPaye, 0)
);
</script>

<template>
  <section class="invoice-detail">
    <header class="detail-heading">
      <div>
        <div class="eyebrow">Fiche facture fournisseur · ID {{ facture.id }}</div>
        <h1>{{ facture.numeroFactureFournisseur }}</h1>
        <p>Facture fournisseur · {{ facture.fournisseurNom }}</p>
      </div>
      <Tag :value="statusLabel" :severity="statusSeverity" />
    </header>

    <div class="actions">
      <Button
        v-if="isFinance && facture.bloquee"
        label="Réévaluer le rapprochement"
        icon="pi pi-refresh"
        severity="warn"
        outlined
        :loading="loading"
        @click="emit('reevaluate', facture)"
      />
      <Button
        v-if="isFinance && !facture.bloquee"
        :label="facture.statut === 'PAYEE' ? 'Voir les paiements' : 'Gérer les paiements'"
        icon="pi pi-wallet"
        :severity="facture.statut === 'PAYEE' ? 'secondary' : 'primary'"
        :outlined="facture.statut === 'PAYEE'"
        @click="emit('openPayments', facture)"
      />
      <Button
        label="Ouvrir le bon de commande"
        icon="pi pi-external-link"
        severity="secondary"
        text
        @click="emit('openCommande', facture.bcId)"
      />
    </div>

    <Message v-if="facture.bloquee" severity="error" :closable="false">
      <strong>Règlement suspendu.</strong>
      {{ facture.motifBlocage || 'Le rapprochement de la facture présente un écart.' }}
      Réévaluez la facture après correction des réceptions ou des quantités facturées.
    </Message>
    <Message v-else-if="facture.statut === 'PAYEE'" severity="success" :closable="false">
      Cette facture est réglée. Le montant exécuté enregistré est {{ formatMontantAr(paidAmount) }}.
    </Message>
    <Message v-else severity="info" :closable="false">
      Le rapprochement est conforme. Le paiement peut être planifié par la Finance.
    </Message>

    <dl class="summary">
      <div><dt>ID facture</dt><dd>#{{ facture.id }}</dd></div>
      <div><dt>N° facture fournisseur</dt><dd>{{ facture.numeroFactureFournisseur }}</dd></div>
      <div><dt>Fournisseur</dt><dd>{{ facture.fournisseurNom }} · ID {{ facture.fournisseurId }}</dd></div>
      <div>
        <dt>Bon de commande</dt>
        <dd><Button :label="`${facture.referenceBc} · ID ${facture.bcId}`" text @click="emit('openCommande', facture.bcId)" /></dd>
      </div>
      <div><dt>Date de facture</dt><dd>{{ formatDateIso(facture.dateFacture) }}</dd></div>
      <div><dt>Date d’échéance</dt><dd>{{ formatDateIso(facture.dateEcheancePaiement) }}</dd></div>
      <div><dt>Enregistrée le</dt><dd>{{ formatDateTimeIso(facture.dateCreation) }}</dd></div>
      <div><dt>Montant facturé</dt><dd class="total">{{ formatMontantAr(facture.montantTotal) }}</dd></div>
      <div><dt>Montant réglé</dt><dd>{{ formatMontantAr(paidAmount) }}</dd></div>
    </dl>

    <section class="section">
      <div class="section-heading">
        <div><h2>Rapprochement commande · réception · facture</h2><p>Le contrôle compare les quantités facturées avec les quantités reçues validées.</p></div>
        <Tag :value="facture.bloquee ? 'Écart détecté' : 'Conforme'" :severity="facture.bloquee ? 'danger' : 'success'" />
      </div>
      <DataTable :value="facture.lignes" data-key="ligneBcId" striped-rows responsive-layout="scroll">
        <Column field="articleLibelle" header="Article" />
        <Column header="Qté commandée"><template #body="{ data }">{{ data.quantiteCommandee }}</template></Column>
        <Column header="Qté reçue"><template #body="{ data }">{{ data.quantiteRecue }}</template></Column>
        <Column header="Qté facturée"><template #body="{ data }">{{ data.quantiteFacturee }}</template></Column>
        <Column header="Montant ligne"><template #body="{ data }">{{ formatMontantAr(data.montantFactureLigne) }}</template></Column>
        <Column header="Contrôle">
          <template #body="{ data }"><Tag :value="data.conformeReception ? 'Conforme' : 'Écart'" :severity="data.conformeReception ? 'success' : 'danger'" /></template>
        </Column>
        <Column field="motifBlocageLigne" header="Détail de l’écart" />
      </DataTable>
    </section>

    <section class="section">
      <div class="section-heading">
        <div><h2>Réceptions associées</h2><p>Documents de réception rattachés au bon de commande de cette facture.</p></div>
        <Tag :value="`${receptions.length} réception(s)`" severity="secondary" />
      </div>
      <DataTable v-if="receptions.length" :value="receptions" data-key="id" responsive-layout="scroll">
        <Column field="referenceBr" header="Bon de réception" />
        <Column field="referenceBl" header="Bon de livraison" />
        <Column header="Date"><template #body="{ data }">{{ formatDateTimeIso(data.dateReception) }}</template></Column>
        <Column header="Statut">
          <template #body="{ data }">
            <Tag
              :value="data.statut === 'VALIDEE' ? 'Validée' : data.statut === 'ECART_SIGNALE' ? 'Écart BL/BR' : 'Brouillon'"
              :severity="data.statut === 'VALIDEE' ? 'success' : data.statut === 'ECART_SIGNALE' ? 'warn' : 'info'"
            />
          </template>
        </Column>
        <Column header="Stock"><template #body="{ data }">{{ data.stockMisAJour ? 'Mis à jour' : 'En attente' }}</template></Column>
      </DataTable>
      <Message v-else severity="warn" :closable="false">Aucune réception n’est associée au bon de commande {{ facture.referenceBc }}.</Message>
    </section>

    <section class="section">
      <div class="section-heading">
        <div><h2>Historique des paiements</h2><p>Planifications et règlements enregistrés pour cette facture.</p></div>
        <Button
          v-if="isFinance && !facture.bloquee"
          label="Ouvrir la gestion des paiements"
          icon="pi pi-wallet"
          text
          @click="emit('openPayments', facture)"
        />
      </div>
      <DataTable v-if="paiements.length" :value="paiements" data-key="id" responsive-layout="scroll">
        <Column field="id" header="ID paiement" />
        <Column header="Montant"><template #body="{ data }">{{ formatMontantAr(data.montantPaye) }}</template></Column>
        <Column header="Mode"><template #body="{ data }">{{ data.modePaiement }}</template></Column>
        <Column header="Date prévue"><template #body="{ data }">{{ formatDateIso(data.datePaiementPrevue) }}</template></Column>
        <Column header="Statut">
          <template #body="{ data }"><Tag :value="data.statut === 'EXECUTE' ? 'Exécuté' : 'Planifié'" :severity="data.statut === 'EXECUTE' ? 'success' : 'info'" /></template>
        </Column>
      </DataTable>
      <Message v-else severity="secondary" :closable="false">Aucun paiement n’a encore été planifié.</Message>
    </section>

    <section v-if="commande" class="section command-summary">
      <div>
        <h2>Résumé du bon de commande</h2>
        <p>{{ commande.reference }} · {{ commande.fournisseurNom }} · statut {{ commande.statut }}</p>
      </div>
      <Button label="Voir la fiche BC" icon="pi pi-arrow-right" text @click="emit('openCommande', commande.id)" />
    </section>
  </section>
</template>

<style scoped>
.invoice-detail { display: grid; gap: 1.15rem; }
.detail-heading, .section-heading, .actions, .command-summary { align-items: center; display: flex; flex-wrap: wrap; gap: 0.75rem; justify-content: space-between; }
.detail-heading h1 { font-size: 1.55rem; margin: 0.2rem 0; }
.detail-heading p, .section-heading p, .command-summary p { color: var(--p-text-muted-color); margin: 0; }
.eyebrow { color: var(--p-text-muted-color); font-size: 0.78rem; font-weight: 600; text-transform: uppercase; }
.summary { background: var(--p-content-background); border: 1px solid var(--p-content-border-color); border-radius: 0.75rem; display: grid; gap: 1rem; grid-template-columns: repeat(3, minmax(0, 1fr)); margin: 0; padding: 1rem; }
.summary div { min-width: 0; }
.summary dt { color: var(--p-text-muted-color); font-size: 0.8rem; }
.summary dd { font-weight: 600; margin: 0.35rem 0 0; overflow-wrap: anywhere; }
.summary dd.total { color: var(--p-primary-color); font-size: 1.1rem; }
.summary :deep(.p-button) { padding: 0; }
.section { display: grid; gap: 0.75rem; }
.section-heading h2, .command-summary h2 { font-size: 1.05rem; margin: 0 0 0.25rem; }
.command-summary { border: 1px solid var(--p-content-border-color); border-radius: 0.75rem; padding: 1rem; }
@media (max-width: 760px) { .summary { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 480px) { .summary { grid-template-columns: 1fr; } }
</style>
