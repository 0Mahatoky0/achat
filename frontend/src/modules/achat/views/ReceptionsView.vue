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
import { formatDateIso, formatDateTimeIso, formatMontantAr } from '@/shared/utils/formatters';
import { bonsCommandeApi } from '../api/bonsCommande.api';
import { receptionsApi } from '../api/receptions.api';
import { retoursApi } from '../api/retours.api';
import type { BcResponse } from '../types/bc.types';
import type {
  BonRetourResponse,
  CreateReceptionRequest,
  LigneRetourInput,
  ReceptionResponse
} from '../types/reception.types';
import { useAchatAction } from '../composables/useAchatAction';
import ReceptionFiche from '../components/ReceptionFiche.vue';
import BonRetourFiche from '../components/BonRetourFiche.vue';

const props = defineProps<{ role: UserRole; initialBcId?: number }>();
const emit = defineEmits<{ openCommande: [bcId: number] }>();
const { loading, error, run } = useAchatAction();
const commandes = ref<BcResponse[]>([]);
const receptions = ref<ReceptionResponse[]>([]);
const bonsRetour = ref<BonRetourResponse[]>([]);
const activeTab = ref<'receptions' | 'returns'>('receptions');
const receptionDetail = ref<ReceptionResponse>();
const returnDetail = ref<BonRetourResponse>();
const returnSourceReception = ref<ReceptionResponse>();
const receptionDialogVisible = ref(false);
const returnDialogVisible = ref(false);
const selectedBcId = ref<number>();
const editingReceptionId = ref<number>();
const selectedReturnReceptionId = ref<number>();
const returnReason = ref('');
const returnLines = ref<LigneRetourInput[]>([]);
const form = reactive<CreateReceptionRequest>({
  bcId: 0,
  referenceBl: '',
  lignes: []
});

const activeCommand = computed(() => commandes.value.find((item) => item.id === selectedBcId.value));
const pendingCommands = computed(() =>
  commandes.value.filter((commande) => !['RECEPTIONNE', 'CLOTURE'].includes(commande.statut))
);
const validReceptions = computed(() =>
  receptions.value.filter((reception) => reception.statut === 'VALIDEE')
);
const selectedReturnReception = computed(() =>
  receptions.value.find((reception) => reception.id === selectedReturnReceptionId.value)
);
const receptionBonRetours = computed(() =>
  receptionDetail.value
    ? bonsRetour.value.filter((item) => item.receptionId === receptionDetail.value?.id)
    : []
);

async function load(): Promise<void> {
  const commandList = await run(() => bonsCommandeApi.lister());
  if (!commandList) return;
  commandes.value = commandList;
  const receptionLists = await run(() =>
    Promise.all(commandList.map((commande) => receptionsApi.listerParBonCommande(commande.id)))
  );
  if (!receptionLists) return;
  receptions.value = receptionLists.flat();
  const returnLists = await run(() =>
    Promise.all(receptions.value.map((reception) => retoursApi.listerParReception(reception.id)))
  );
  if (returnLists) bonsRetour.value = returnLists.flat();
}

function resetReceptionForm(): void {
  editingReceptionId.value = undefined;
  selectedBcId.value = undefined;
  form.bcId = 0;
  form.referenceBl = '';
  form.lignes = [];
}

function selectCommand(bcId: number | undefined): void {
  const commande = commandes.value.find((item) => item.id === bcId);
  if (!commande) return;
  selectedBcId.value = commande.id;
  form.bcId = commande.id;
  form.lignes = commande.lignes
    .filter((line) => line.resteALivrer > 0)
    .map((line) => ({
      ligneBcId: line.id,
      quantiteBl: line.resteALivrer,
      quantiteRecueBr: line.resteALivrer,
      conformeQualite: true
    }));
}

function openNewReception(bcId?: number): void {
  resetReceptionForm();
  receptionDetail.value = undefined;
  returnDetail.value = undefined;
  activeTab.value = 'receptions';
  if (bcId) {
    const commande = commandes.value.find((item) => item.id === bcId);
    if (!commande) {
      error.value = `Bon de commande ${bcId} introuvable.`;
      return;
    }
    if (!pendingCommands.value.some((item) => item.id === bcId)) {
      error.value = `${commande.reference} est déjà entièrement réceptionné.`;
      return;
    }
    selectCommand(bcId);
  }
  receptionDialogVisible.value = true;
}

function editReception(reception: ReceptionResponse): void {
  const commande = commandes.value.find((item) => item.id === reception.bcId);
  if (!commande) {
    error.value = `Bon de commande ${reception.referenceBc} introuvable.`;
    return;
  }
  editingReceptionId.value = reception.id;
  selectedBcId.value = commande.id;
  form.bcId = commande.id;
  form.referenceBl = reception.referenceBl;
  form.lignes = reception.lignes.map((line) => ({
    ligneBcId: line.ligneBcId,
    quantiteBl: line.quantiteBl,
    quantiteRecueBr: line.quantiteRecueBr,
    conformeQualite: line.conformeQualite,
    remarqueEcart: line.remarqueEcart ?? undefined
  }));
  receptionDialogVisible.value = true;
}

async function saveReception(): Promise<void> {
  if (!form.bcId || !form.referenceBl.trim() || !form.lignes.length) {
    error.value = 'Choisissez un bon de commande, saisissez la référence du BL et renseignez au moins une ligne.';
    return;
  }
  const saved = await run(() =>
    editingReceptionId.value
      ? receptionsApi.modifierBrouillon(editingReceptionId.value, form)
      : receptionsApi.creerBrouillon(form)
  );
  if (!saved) return;
  receptionDialogVisible.value = false;
  editingReceptionId.value = undefined;
  receptionDetail.value = saved;
  returnDetail.value = undefined;
  activeTab.value = 'receptions';
  await load();
}

async function validateReception(reception: ReceptionResponse): Promise<void> {
  const result = await run(() => receptionsApi.valider(reception.id));
  if (!result) return;
  receptionDetail.value = result;
  await load();
}

function openReceptionFiche(reception: ReceptionResponse): void {
  receptionDetail.value = reception;
  returnDetail.value = undefined;
  activeTab.value = 'receptions';
}

function openNewReturn(reception?: ReceptionResponse): void {
  if (!validReceptions.value.length) {
    error.value = 'Un bon de retour ne peut être créé qu’à partir d’une réception validée.';
    return;
  }
  returnDetail.value = undefined;
  activeTab.value = 'returns';
  returnReason.value = '';
  selectedReturnReceptionId.value = reception?.id ?? undefined;
  returnLines.value = reception
    ? reception.lignes
        .filter((line) => line.quantiteRecueBr > 0)
        .map((line) => ({
          ligneReceptionId: line.ligneBcId,
          quantiteRetournee: 0,
          motifRetour: 'DEFECTUEUX'
        }))
    : [];
  returnDialogVisible.value = true;
}

function selectReturnReception(receptionId: number | undefined): void {
  selectedReturnReceptionId.value = receptionId;
  const reception = validReceptions.value.find((item) => item.id === receptionId);
  returnLines.value = reception
    ? reception.lignes
        .filter((line) => line.quantiteRecueBr > 0)
        .map((line) => ({
          ligneReceptionId: line.ligneBcId,
          quantiteRetournee: 0,
          motifRetour: 'DEFECTUEUX'
        }))
    : [];
}

async function createReturn(): Promise<void> {
  const reception = selectedReturnReception.value;
  if (!reception || !returnReason.value.trim()) {
    error.value = 'Choisissez une réception et renseignez le motif global du retour.';
    return;
  }
  const lines = returnLines.value.filter((line) => line.quantiteRetournee > 0);
  if (!lines.length) {
    error.value = 'Indiquez une quantité à retourner pour au moins un article.';
    return;
  }
  const created = await run(() =>
    retoursApi.creer({
      receptionId: reception.id,
      motifGlobal: returnReason.value.trim(),
      lignes: lines
    })
  );
  if (!created) return;
  returnDialogVisible.value = false;
  returnDetail.value = created;
  returnSourceReception.value = selectedReturnReception.value;
  receptionDetail.value = undefined;
  activeTab.value = 'returns';
  await load();
}

async function openReturnFiche(bonRetour: BonRetourResponse): Promise<void> {
  returnDetail.value = bonRetour;
  receptionDetail.value = undefined;
  activeTab.value = 'returns';
  returnSourceReception.value =
    receptions.value.find((item) => item.id === bonRetour.receptionId) ??
    await run(() => receptionsApi.getById(bonRetour.receptionId));
}

async function validateReturn(bonRetour: BonRetourResponse): Promise<void> {
  const result = await run(() => retoursApi.valider(bonRetour.id));
  if (!result) return;
  returnDetail.value = result;
  await load();
}

function backToList(tab: 'receptions' | 'returns'): void {
  receptionDetail.value = undefined;
  returnDetail.value = undefined;
  activeTab.value = tab;
}

function openCommande(bcId: number): void {
  emit('openCommande', bcId);
}

watch(
  () => props.initialBcId,
  async (bcId) => {
    await load();
    if (bcId) openNewReception(bcId);
  },
  { immediate: true }
);
</script>

<template>
  <section class="page">
    <Message v-if="error" severity="error" :closable="false">{{ error }}</Message>

    <template v-if="!receptionDetail && !returnDetail">
      <header class="page-heading">
        <div>
          <h1>{{ activeTab === 'receptions' ? 'Bons de réception' : 'Bons de retour' }}</h1>
          <p>
            {{ activeTab === 'receptions'
              ? 'Enregistrer et contrôler les réceptions des livraisons par rapport aux BL.'
              : 'Consulter et suivre les retours établis sur une réception validée.' }}
          </p>
        </div>
        <Button
          v-if="activeTab === 'receptions' && role === 'RECEPTIONNAIRE'"
          label="Nouvelle réception"
          icon="pi pi-plus"
          :disabled="!pendingCommands.length"
          @click="openNewReception()"
        />
        <Button
          v-if="activeTab === 'returns' && role === 'RECEPTIONNAIRE'"
          label="Nouveau bon de retour"
          icon="pi pi-plus"
          :disabled="!validReceptions.length"
          @click="openNewReturn()"
        />
      </header>

      <nav class="document-tabs" aria-label="Documents de réception">
        <Button
          :label="`Bons de réception (${receptions.length})`"
          icon="pi pi-inbox"
          :outlined="activeTab !== 'receptions'"
          :severity="activeTab === 'receptions' ? 'primary' : 'secondary'"
          @click="backToList('receptions')"
        />
        <Button
          :label="`Bons de retour (${bonsRetour.length})`"
          icon="pi pi-replay"
          :outlined="activeTab !== 'returns'"
          :severity="activeTab === 'returns' ? 'primary' : 'secondary'"
          @click="backToList('returns')"
        />
      </nav>

      <template v-if="activeTab === 'receptions'">
        <DataTable v-if="receptions.length" :value="receptions" :loading="loading" data-key="id" striped-rows responsive-layout="scroll">
          <Column field="referenceBr" header="N° BR" />
          <Column field="referenceBl" header="N° BL" />
          <Column field="referenceBc" header="Bon de commande" />
          <Column header="Date de réception"><template #body="{ data }">{{ formatDateIso(data.dateReception.slice(0, 10)) }}</template></Column>
          <Column header="Lignes"><template #body="{ data }">{{ data.lignes.length }}</template></Column>
          <Column header="Statut">
            <template #body="{ data }">
              <Tag
                :value="data.statut === 'VALIDEE' ? 'Validée' : data.statut === 'ECART_SIGNALE' ? 'Écart BL/BR' : 'Brouillon'"
                :severity="data.statut === 'VALIDEE' ? 'success' : data.statut === 'ECART_SIGNALE' ? 'warn' : 'info'"
              />
            </template>
          </Column>
          <Column header="Stock"><template #body="{ data }">{{ data.stockMisAJour ? 'Mis à jour' : 'En attente' }}</template></Column>
          <Column header="">
            <template #body="{ data }"><Button label="Voir la fiche" icon="pi pi-eye" size="small" @click="openReceptionFiche(data)" /></template>
          </Column>
        </DataTable>
        <Message v-if="!receptions.length && !loading" severity="info" :closable="false">Aucun bon de réception enregistré.</Message>
      </template>

      <template v-else>
        <DataTable v-if="bonsRetour.length" :value="bonsRetour" :loading="loading" data-key="id" striped-rows responsive-layout="scroll">
          <Column field="reference" header="N° bon de retour" />
          <Column field="referenceBr" header="Réception d’origine" />
          <Column header="Bon de commande"><template #body="{ data }">{{ commandes.find((commande) => commande.id === data.bcId)?.reference ?? `BC-${data.bcId}` }}</template></Column>
          <Column header="Date de création"><template #body="{ data }">{{ formatDateTimeIso(data.dateCreation) }}</template></Column>
          <Column field="auteurNom" header="Établi par" />
          <Column header="Impact financier"><template #body="{ data }">{{ formatMontantAr(data.impactFinancier) }}</template></Column>
          <Column header="Statut"><template #body="{ data }"><Tag :value="data.statut === 'VALIDE' ? 'Validé' : 'À valider'" :severity="data.statut === 'VALIDE' ? 'success' : 'warn'" /></template></Column>
          <Column header="">
            <template #body="{ data }"><Button label="Voir la fiche" icon="pi pi-eye" size="small" @click="openReturnFiche(data)" /></template>
          </Column>
        </DataTable>
        <Message v-if="!bonsRetour.length && !loading" severity="info" :closable="false">Aucun bon de retour enregistré.</Message>
      </template>
    </template>

    <template v-else-if="receptionDetail">
      <div class="breadcrumb">
        <Button label="Bons de réception" text @click="backToList('receptions')" /> › {{ receptionDetail.referenceBr }}
      </div>
      <ReceptionFiche
        :reception="receptionDetail"
        :bons-retour="receptionBonRetours"
        :role="role"
        :loading="loading"
        @edit="editReception"
        @validate="validateReception"
        @create-return="openNewReturn"
        @open-commande="openCommande"
        @open-bon-retour="openReturnFiche"
      />
    </template>

    <template v-else-if="returnDetail">
      <div class="breadcrumb">
        <Button label="Bons de retour" text @click="backToList('returns')" /> › {{ returnDetail.reference }}
      </div>
      <BonRetourFiche
        :bon-retour="returnDetail"
        :reception="returnSourceReception"
        :role="role"
        :loading="loading"
        @open-reception="openReceptionFiche"
        @open-commande="openCommande"
        @validate="validateReturn"
      />
    </template>

    <Dialog v-model:visible="receptionDialogVisible" modal :header="editingReceptionId ? 'Modifier le brouillon de réception' : 'Nouvelle réception'" :style="{ width: 'min(56rem, 96vw)' }">
      <form class="form-grid" @submit.prevent="saveReception">
        <label class="wide">Bon de commande
          <Select
            :model-value="selectedBcId"
            :options="pendingCommands"
            option-label="reference"
            option-value="id"
            placeholder="Choisir le bon de commande livré"
            @update:model-value="selectCommand"
          />
        </label>
        <label class="wide">Référence du bon de livraison<InputText v-model="form.referenceBl" required /></label>
        <div v-if="!form.lignes.length && selectedBcId" class="wide muted">Aucune quantité ne reste à réceptionner pour cette commande.</div>
        <div v-for="line in form.lignes" :key="line.ligneBcId" class="line-row">
          <strong>{{ activeCommand?.lignes.find((item) => item.id === line.ligneBcId)?.articleLibelle }}</strong>
          <label>Quantité BL<InputNumber v-model="line.quantiteBl" :min="0" :max-fraction-digits="0" /></label>
          <label>Quantité BR<InputNumber v-model="line.quantiteRecueBr" :min="0" :max-fraction-digits="0" /></label>
          <label>Qualité conforme
            <Select v-model="line.conformeQualite" :options="[{ label: 'Oui', value: true }, { label: 'Non', value: false }]" option-label="label" option-value="value" />
          </label>
        </div>
        <Message v-if="form.lignes.some((line) => line.quantiteBl !== line.quantiteRecueBr)" class="wide" severity="warn" :closable="false">
          Les quantités du BL et du BR doivent correspondre pour valider la réception.
        </Message>
        <footer class="wide dialog-actions">
          <Button type="button" label="Annuler" severity="secondary" text @click="receptionDialogVisible = false" />
          <Button type="submit" :label="editingReceptionId ? 'Enregistrer les modifications' : 'Enregistrer le brouillon'" :loading="loading" />
        </footer>
      </form>
    </Dialog>

    <Dialog v-model:visible="returnDialogVisible" modal header="Nouveau bon de retour" :style="{ width: 'min(42rem, 96vw)' }">
      <form class="return-form" @submit.prevent="createReturn">
        <label>Réception d’origine
          <Select
            :model-value="selectedReturnReceptionId"
            :options="validReceptions"
            option-label="referenceBr"
            option-value="id"
            placeholder="Choisir une réception validée"
            @update:model-value="selectReturnReception"
          />
        </label>
        <label>Motif général<Textarea v-model="returnReason" rows="3" placeholder="Décrire la raison du retour" required /></label>
        <div v-for="line in returnLines" :key="line.ligneReceptionId" class="return-line">
          <strong>{{ selectedReturnReception?.lignes.find((item) => item.ligneBcId === line.ligneReceptionId)?.articleLibelle }}</strong>
          <label>Quantité<InputNumber
            v-model="line.quantiteRetournee"
            :min="0"
            :max="selectedReturnReception?.lignes.find((item) => item.ligneBcId === line.ligneReceptionId)?.quantiteRecueBr"
            :max-fraction-digits="0"
          /></label>
          <label>Motif
            <Select v-model="line.motifRetour" :options="[{ label: 'Défectueux', value: 'DEFECTUEUX' }, { label: 'Trop perçu', value: 'TROP_PERCU' }]" option-label="label" option-value="value" />
          </label>
        </div>
        <p v-if="selectedReturnReception && !returnLines.length" class="muted">Aucune quantité reçue ne peut être retournée sur cette réception.</p>
        <footer class="dialog-actions">
          <Button type="button" label="Annuler" severity="secondary" text @click="returnDialogVisible = false" />
          <Button type="submit" label="Enregistrer le bon de retour" :loading="loading" :disabled="!returnLines.length" />
        </footer>
      </form>
    </Dialog>
  </section>
</template>

<style scoped>
.page { display: grid; gap: 1rem; }
.page-heading, .dialog-actions { align-items: center; display: flex; flex-wrap: wrap; gap: 0.65rem; justify-content: space-between; }
.page-heading h1 { font-size: 1.4rem; margin: 0; }
.page-heading p, .muted { color: var(--p-text-muted-color); margin: 0.3rem 0 0; }
.document-tabs { border-bottom: 1px solid var(--p-content-border-color); display: flex; flex-wrap: wrap; gap: 0.5rem; padding-bottom: 0.75rem; }
.breadcrumb { align-items: center; color: var(--p-text-muted-color); display: flex; gap: 0.25rem; }
.form-grid, .return-form { display: grid; gap: 1rem; }
.form-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
label { display: grid; font-size: 0.85rem; gap: 0.35rem; }
label :deep(.p-inputtext), label :deep(.p-textarea), label :deep(.p-select), label :deep(.p-inputnumber) { width: 100%; }
.wide { grid-column: 1 / -1; }
.line-row { align-items: end; border-top: 1px solid var(--p-content-border-color); display: grid; gap: 0.75rem; grid-column: 1 / -1; grid-template-columns: 1.5fr repeat(3, 1fr); padding-top: 0.75rem; }
.return-line { align-items: end; border-top: 1px solid var(--p-content-border-color); display: grid; gap: 0.75rem; grid-template-columns: 1.5fr 1fr 1fr; padding-top: 0.75rem; }
.dialog-actions { justify-content: flex-end; }
@media (max-width: 700px) { .form-grid, .line-row, .return-line { grid-template-columns: 1fr; } }
</style>
