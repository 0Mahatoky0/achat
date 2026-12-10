import { ref } from 'vue';

export function useAchatAction() {
  const loading = ref(false);
  const error = ref('');

  async function run<T>(action: () => Promise<T>): Promise<T | undefined> {
    loading.value = true;
    error.value = '';
    try {
      return await action();
    } catch (cause) {
      error.value = cause instanceof Error ? cause.message : 'Une erreur inattendue est survenue.';
      return undefined;
    } finally {
      loading.value = false;
    }
  }

  return { loading, error, run };
}
