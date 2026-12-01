// Punto de entrada: crea la aplicación Vue y conecta Pinia y el enrutador.
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import enrutador from './enrutador'
import './estilos/main.css'

createApp(App).use(createPinia()).use(enrutador).mount('#app')
