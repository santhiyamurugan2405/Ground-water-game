import { getSession } from '../api.js';

export function renderHome() {
  const user = getSession();
  const authButtons = user
    ? `<button class="btn btn-primary btn-lg" data-nav="/dashboard">Go to Dashboard</button>`
    : `<button class="btn btn-primary btn-lg" data-nav="/signup">Start Adventure</button>
       <button class="btn btn-secondary btn-lg" data-nav="/login">Login</button>`;

  window.__pageInit = () => {
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => { window.location.hash = btn.dataset.nav; });
    });
  };

  return `
    <section class="hero">
      <div class="hero-bubbles" aria-hidden="true">
        ${Array.from({ length: 14 }, (_, i) => `<span class="bubble" style="--i:${i}"></span>`).join('')}
      </div>
      <div class="hero-content">
        <div class="hero-logo">💧</div>
        <h1 class="hero-title">AquaQuest</h1>
        <p class="hero-subtitle">Learn. Play. Save Water.</p>
        <p class="hero-desc">Join AquaQuest and learn how simple actions can protect groundwater and save water for the future.</p>
        <div class="hero-buttons">${authButtons}</div>
      </div>
      <div class="hero-wave" aria-hidden="true">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none"><path d="M0,60 C240,100 480,20 720,60 C960,100 1200,20 1440,60 L1440,120 L0,120 Z" fill="#e8f7ff"/></svg>
      </div>
    </section>

    <section class="features">
      <div class="feature-card">
        <div class="feature-icon">🎮</div>
        <h3>Play & Learn</h3>
        <p>Watch short videos, answer fun questions, and earn points.</p>
      </div>
      <div class="feature-card">
        <div class="feature-icon">🏅</div>
        <h3>Earn Badges</h3>
        <p>Complete levels and collect all 5 water hero badges.</p>
      </div>
      <div class="feature-card">
        <div class="feature-icon">🌍</div>
        <h3>Save the Planet</h3>
        <p>Discover simple ways to protect water every day.</p>
      </div>
    </section>
  `;
}
