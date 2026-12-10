import { createApp } from 'vue';
import 'primeicons/primeicons.css';
import './assets/main.css';
import { installPrimeVue } from './app/providers/primevue';
import App from './App.vue';

const app = createApp(App);

installPrimeVue(app);

app.mount('#app');