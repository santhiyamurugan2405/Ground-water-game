import { router } from './router.js';

const app = document.getElementById('app');

window.addEventListener('hashchange', () => router(app));
window.addEventListener('DOMContentLoaded', () => router(app));

export { app };
