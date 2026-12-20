import { createApp } from 'vue';
import App from './App.vue';
import router from './router';

import $ from 'jquery';
window.$ = window.jQuery = $;

import 'bootstrap';
import './assets/scss/main.scss';

createApp(App)
  .use(router)
  .mount('#app');
