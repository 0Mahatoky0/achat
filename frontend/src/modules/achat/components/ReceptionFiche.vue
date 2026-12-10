<script setup lang="ts">
import { computed } from 'vue';
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Message from 'primevue/message';
import Tag from 'primevue/tag';
import { formatDateTimeIso, formatMontantAr } from '@/shared/utils/formatters';
import type { UserRole } from '@/shared/types/common.types';
import type { BonRetourResponse, ReceptionResponse } from '../types/reception.types';

const props = defineProps<{
  reception: ReceptionResponse;
  bonsRetour: BonRetourResponse[];
  role: UserRole;
  loading: boolean;
}>();
const emit = defineEmits<{
  edit: [reception: ReceptionResponse];
  validate: [reception: ReceptionResponse];
  createReturn: [reception: ReceptionResponse];
  openCommande: [bcId: number];
  openBonRetour: [bonRetour: BonRetourResponse];
}>();

const hasQuantityMismatch = computed(() =>
  props.reception.lignes.some((line) => line.quantiteBl !== line.quantiteRecueBr)
);
const isValidated = computed(() => props.reception.statut === 'VALIDEE');
</script>

<template>
  <section class="fiche">
    <header class="fiche-heading">
      <div>
        <div class="eyebrow">Fiche bon de réception</div>
        <h1>{{ reception.referenceBr }}</h1>
        <p>Réception associée au bon de commande {{ reception.referenceBc }}</p>
      </div>
      <Tag
        :value="isValidated ? 'Validée' : reception.statut === 'ECART_SIGNALE' ? 'Écart BL/BR' : 'Brouillon'"
        :severity="isValidated ? 'success' : reception.statut === 'ECART_SIGNALE' ? 'warn' : 'info'"
      />
    </header>

    <div class="actions">
      <Button
        v-if="role === 'RECEPTIONNAIRE' && !isValidated"
        label="Modifier le brouillon"
        icon="pi pi-pencil"
        severity="secondary"
        outlined
        @click="emit('edit', reception)"
      />
      <Button
        v-if="role === 'RECEPTIONNAIRE' && !isValidated"
        label="Valider la réception"
        icon="pi pi-check"
        :disabled="hasQuantityMismatch"
        :loading="loading"
        @click="emit('validate', reception)"
      />
      <Button
        v-if="role === 'RECEPTIONNAIRE' && isValidated"
        label="Créer un bon de retour"
        icon="pi pi-replay"
        severity="warn"
        outlined
        @click="emit('createReturn', reception)"
      />
      <Button
        label="Ouvrir le bon de commande"
        icon="pi pi-external-link"
        severity="secondary"
        text
        @click="emit('openCommande', reception.bcId)"
      />
    </div>

    <Message v-if="hasQuantityMismatch && !isValidated" severity="warn" :closable="false">
      La validation est indisponible : les quantités du bon de livraison et du bon de réception doivent correspondre.
      Corrigez le brouillon avant de le valider.
    </Message>

    <dl class="summary">
      <div><dt>Bon de réception</dt><dd>{{ reception.referenceBr }}</dd></div>
      <div><dt>Bon de livraison</dt><dd>{{ reception.referenceBl }}</dd></div>
      <div>
        <dt>Bon de commande</dt>
        <dd><Button :label="reception.referenceBc" text @click="emit('openCommande', reception.bcId)" /></dd>
      </div>
      <div><dt>Date de réception</dt><dd>{{ formatDateTimeIso(reception.dateReception) }}</dd></div>
      <div><dt>Date de validation</dt><dd>{{ reception.dateValidation ? formatDateTimeIso(reception.dateValidation) : 'Non validée' }}</dd></div>
      <div><dt>Mise à jour du stock</dt><dd>{{ reception.stockMisAJour ? 'Effectuée' : 'En attente de validation' }}</dd></div>
    </dl>

    <section class="document-section">
      <div class="section-heading">
        <div><h2>Lignes réceptionnées</h2><p>Quantités déclarées sur le BL et constatées sur le BR.</p></div>
        <Tag :value="`${reception.lignes.length} ligne(s)`" severity="secondary" />
      </div>
      <DataTable :value="reception.lignes" data-key="id" striped-rows responsive-layout="scroll">
        <Column field="articleLibelle" header="Article" />
        <Column header="Commandé"><template #body="{ data }">{{ data.quantiteCommandee }}</template></Column>
        <Column header="Qté BL"><template #body="{ data }">{{ data.quantiteBl }}</template></Column>
        <Column header="Qté BR"><template #body="{ data }">{{ data.quantiteRecueBr }}</template></Column>
        <Column header="Reste à livrer"><template #body="{ data }">{{ data.resteALivrer }}</template></Column>
        <Column header="Qualité">
          <template #body="{ data }"><Tag :value="data.conformeQualite ? 'Conforme' : 'Non conforme'" :severity="data.conformeQualite ? 'success' : 'danger'" /></template>
        </Column>
        <Column field="remarqueEcart" header="Remarque" />
      </DataTable>
    </section>

    <section class="document-section">
      <div class="section-heading">
        <div><h2>Bons de retour liés</h2><p>Retours établis à partir de cette réception.</p></div>
        <Tag :value="`${bonsRetour.length} document(s)`" severity="secondary" />
      </div>
      <DataTable v-if="bonsRetour.length" :value="bonsRetour" data-key="id" responsive-layout="scroll">
        <Column field="reference" header="Référence" />
        <Column header="Impact financier"><template #body="{ data }">{{ formatMontantAr(data.impactFinancier) }}</template></Column>
        <Column header="Statut"><template #body="{ data }"><Tag :value="data.statut === 'VALIDE' ? 'Validé' : 'À valider'" :severity="data.statut === 'VALIDE' ? 'success' : 'warn'" /></template></Column>
        <Column header=""><template #body="{ data }"><Button label="Voir la fiche" text @click="emit('openBonRetour', data)" /></template></Column>
      </DataTable>
      <Message v-else severity="secondary" :closable="false">Aucun bon de retour n’est associé à cette réception.</Message>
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
