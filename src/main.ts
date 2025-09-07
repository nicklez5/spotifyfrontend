import { createApp } from 'vue'
import { createPinia} from "pinia"
import App from './App.vue'
import { library } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import {faHome, faUser, faMagnifyingGlass, faBook, faPlus, faPlay,faPause} from '@fortawesome/free-solid-svg-icons';
import router from "./router";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
console.log("API URL:", import.meta.env.VITE_API_URL);
library.add(faHome, faUser, faMagnifyingGlass, faBook, faPlus,faPlay,faPause);
const app = createApp(App);
const pinia = createPinia();

app.use(pinia)
app.component('font-awesome-icon', FontAwesomeIcon)
app.use(router).mount('#app')
