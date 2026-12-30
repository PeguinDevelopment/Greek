import { mount } from 'svelte';
import App from './App.svelte';
import { app } from './stores/app.svelte';
import './styles/app.css';
import './styles/learn.css';

void app.init();
mount(App, { target: document.getElementById('app')! });

// Offline-Fähigkeit (nur im Build, damit die Entwicklung nicht aus dem Cache läuft)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  addEventListener('load', () => void navigator.serviceWorker.register('./sw.js'));
}
