<script setup lang="ts">
import Button from 'primevue/button';
import InputText from 'primevue/inputtext';
import { ref } from 'vue';

const nom = ref<string>('');
</script>

<template>
  <main style="padding: 2rem; display: flex; gap: 0.75rem; align-items: center;">
    <InputText v-model="nom" placeholder="Votre nom" />
    <Button label="Valider" icon="pi pi-check" />
  </main>
</template>