<script setup lang="ts">
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Message from 'primevue/message';
import Tag from 'primevue/tag';
import { formatDateTimeIso, formatMontantAr } from '@/shared/utils/formatters';
import type { UserRole } from '@/shared/types/common.types';
import type { BonRetourResponse, ReceptionResponse } from '../types/reception.types';

defineProps<{
  bonRetour: BonRetourResponse;
  reception?: ReceptionResponse;
  role: UserRole;
  loading: boolean;
}>();
const emit = defineEmits<{
  openReception: [reception: ReceptionResponse];
  openCommande: [bcId: number];
  validate: [bonRetour: BonRetourResponse];
}>();
</script>

<template>
  <section class="fiche">
    <header class="fiche-heading">
      <div>
        <div class="eyebrow">Fiche bon de retour fournisseur</div>
        <h1>{{ bonRetour.reference }}</h1>
        <p>Retour établi sur la réception {{ bonRetour.referenceBr }}</p>
      </div>
      <Tag :value="bonRetour.statut === 'VALIDE' ? 'Validé' : 'À valider'" :severity="bonRetour.statut === 'VALIDE' ? 'success' : 'warn'" />
    </header>

    <div class="actions">
      <Button
        v-if="role === 'ACHAT' && bonRetour.statut === 'ENREGISTRE'"
        label="Valider le bon de retour"
        icon="pi pi-check"
        :loading="loading"
        @click="emit('validate', bonRetour)"
      />
      <Button
        v-if="reception"
        label="Ouvrir la réception d’origine"
        icon="pi pi-inbox"
        severity="secondary"
        outlined
        @click="emit('openReception', reception)"
      />
      <Button
        label="Ouvrir le bon de commande"
        icon="pi pi-external-link"
        severity="secondary"
        text
        @click="emit('openCommande', bonRetour.bcId)"
      />
    </div>

    <Message v-if="!reception" severity="warn" :closable="false">Les détails de la réception d’origine ne sont pas disponibles.</Message>

    <dl class="summary">
      <div><dt>Bon de retour</dt><dd>{{ bonRetour.reference }}</dd></div>
      <div>
        <dt>Réception d’origine</dt>
        <dd><Button :label="bonRetour.referenceBr" text :disabled="!reception" @click="reception && emit('openReception', reception)" /></dd>
      </div>
      <div>
        <dt>Bon de commande</dt>
        <dd><Button :label="reception?.referenceBc ?? `BC-${bonRetour.bcId}`" text @click="emit('openCommande', bonRetour.bcId)" /></dd>
      </div>
      <div><dt>Date de création</dt><dd>{{ formatDateTimeIso(bonRetour.dateCreation) }}</dd></div>
      <div><dt>Établi par</dt><dd>{{ bonRetour.auteurNom }}</dd></div>
      <div><dt>Impact financier</dt><dd>{{ formatMontantAr(bonRetour.impactFinancier) }}</dd></div>
    </dl>

    <section class="document-section">
      <div class="section-heading">
        <div><h2>Articles retournés</h2><p>Quantités et motifs déclarés pour chaque ligne.</p></div>
        <Tag :value="`${bonRetour.lignes.length} ligne(s)`" severity="secondary" />
      </div>
      <DataTable :value="bonRetour.lignes" data-key="ligneReceptionId" striped-rows responsive-layout="scroll">
        <Column header="Article">
          <template #body="{ data }">
            {{ reception?.lignes.find((line) => line.ligneBcId === data.ligneReceptionId)?.articleLibelle ?? `Ligne ${data.ligneReceptionId}` }}
          </template>
        </Column>
        <Column header="Quantité retournée"><template #body="{ data }">{{ data.quantiteRetournee }}</template></Column>
        <Column header="Motif">
          <template #body="{ data }">
            <Tag :value="data.motifRetour === 'DEFECTUEUX' ? 'Défectueux' : 'Trop perçu'" :severity="data.motifRetour === 'DEFECTUEUX' ? 'danger' : 'warn'" />
          </template>
        </Column>
      </DataTable>
    </section>
  </section>
</template>

<style scoped>
.fiche { display: grid; gap: 1.25rem; }
.fiche-heading, .section-heading, .actions { align-items: center; display: flex; flex-wrap: wrap; gap: 0.75rem; justify-content: space-between; }
.fiche-heading h1 { font-size: 1.55rem; margin: 0.2rem 0; }
.fiche-heading p, .section-heading p { color: var(--p-text-muted-color); margin: 0; }
.eyebrow { color: var(--p-text-muted-color); font-size: 0.78rem; font-weight: 600; text-transform: uppercase; }
.summary { background: var(--p-content-background); border: 1px solid var(--p-content-border-color); border-radius: 0.75rem; display: grid; gap: 1rem; grid-template-columns: repeat(3, minmax(0, 1fr)); margin: 0; padding: 1rem; }
.summary div { min-width: 0; }
.summary dt { color: var(--p-text-muted-color); font-size: 0.8rem; }
.summary dd { font-weight: 600; margin: 0.35rem 0 0; overflow-wrap: anywhere; }
.summary :deep(.p-button) { padding: 0; }
.document-section { display: grid; gap: 0.75rem; }
.section-heading h2 { font-size: 1.05rem; margin: 0 0 0.25rem; }
@media (max-width: 760px) { .summary { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 480px) { .summary { grid-template-columns: 1fr; } }
</style>
