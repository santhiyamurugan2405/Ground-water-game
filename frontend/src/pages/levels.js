import { getSession, clearSession, getProgress } from '../api.js';
import { LEVELS } from '../gameData.js';

export function renderLevels() {
  const user = getSession();
  if (!user) { window.location.hash = '/login'; return ''; }

  window.__pageInit = async () => {
    document.getElementById('btn-logout').addEventListener('click', () => {
      clearSession();
      window.location.hash = '/';
    });
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => { window.location.hash = btn.dataset.nav; });
    });

    let unlockedLevel = 1;
    let completedLessonsByLevel = {};
    try {
      const progress = await getProgress(user.id);
      if (progress) {
        unlockedLevel = progress.unlockedLevel ?? 1;
        completedLessonsByLevel = progress.completedLessonsByLevel || {};
      }
    } catch (err) {
      document.getElementById('levels-error').textContent = 'Could not reach the server. Showing unlocked levels only.';
    }

    const cards = document.querySelectorAll('.level-card');
    cards.forEach((card) => {
      const id = Number(card.dataset.levelId);
      const locked = id > unlockedLevel;
      if (locked) {
        card.dataset.locked = 'true';
      } else {
        card.addEventListener('click', () => {
          window.location.hash = `/game?levelId=${id}`;
        });
      }
    });
  };

  return `
    <header class="topbar">
      <div class="topbar-left" data-nav="/dashboard"><span class="topbar-logo">💧</span> AquaQuest</div>
      <nav class="topbar-nav">
        <button class="btn btn-ghost" data-nav="/levels">World Map</button>
        <button class="btn btn-ghost" data-nav="/dashboard">Dashboard</button>
        <button class="btn btn-secondary" id="btn-logout">Logout</button>
      </nav>
    </header>

    <main class="levels-page">
      <div class="levels-head">
        <h2>AquaQuest World</h2>
        <p>Choose a level to begin your water-saving adventure!</p>
      </div>
      <div id="levels-error" class="error-text"></div>
      <div class="level-map">
        ${LEVELS.map((lvl, idx) => {
          const isLast = idx === LEVELS.length - 1;
          return `
            <div class="level-card" data-level-id="${lvl.id}" style="--lvl-color:${lvl.color}">
              <div class="level-card-icon">${lvl.icon}</div>
              <div class="level-card-body">
                <h3>Level ${lvl.id}: ${lvl.name}</h3>
                <p>Badge: ${lvl.badgeIcon} ${lvl.badge}</p>
                <span class="level-card-lessons">${lvl.lessons.length} lessons</span>
              </div>
              <div class="level-card-lock">🔒 Locked</div>
              <div class="level-card-cta">Play ▶</div>
            </div>
            ${isLast ? '' : '<div class="level-connector">↓</div>'}
          `;
        }).join('')}
      </div>
    </main>
  `;
}
