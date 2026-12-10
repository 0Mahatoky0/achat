import type { App } from 'vue';
import Aura from '@primeuix/themes/aura';
import PrimeVue from 'primevue/config';

export function installPrimeVue(app: App): void {
  app.use(PrimeVue, {
    theme: {
      preset: Aura
    }
  });
}
