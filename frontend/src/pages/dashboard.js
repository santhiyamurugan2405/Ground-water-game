import { getSession, clearSession, getProgress, getUserBadges } from '../api.js';
import { LEVELS } from '../gameData.js';

export function renderDashboard() {
  const user = getSession();
  if (!user) { window.location.hash = '/login'; return ''; }

  window.__pageInit = async () => {
    const btnLogout = document.getElementById('btn-logout');
    btnLogout.addEventListener('click', () => {
      clearSession();
      window.location.hash = '/';
    });

    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => { window.location.hash = btn.dataset.nav; });
    });

    try {
      const [progress, badges] = await Promise.all([
        getProgress(user.id).catch(() => null),
        getUserBadges(user.id).catch(() => []),
      ]);

      const totalPoints = progress?.totalPoints ?? 0;
      const lessonsCompleted = progress?.lessonsCompleted ?? 0;
      const levelsCompleted = progress?.levelsCompleted ?? 0;
      const unlockedLevel = progress?.unlockedLevel ?? 1;
      const completedLessonsByLevel = progress?.completedLessonsByLevel || {};

      document.getElementById('stat-points').textContent = totalPoints;
      document.getElementById('stat-lessons').textContent = lessonsCompleted;
      document.getElementById('stat-levels').textContent = levelsCompleted;
      document.getElementById('stat-current').textContent = `Level ${unlockedLevel}`;

      const barContainer = document.getElementById('level-bars');
      barContainer.innerHTML = LEVELS.map((lvl) => {
        const done = completedLessonsByLevel[lvl.id] || 0;
        const total = lvl.lessons.length;
        const pct = total ? Math.round((done / total) * 100) : 0;
        const locked = lvl.id > unlockedLevel;
        const status = locked ? '🔒 Locked' : (pct === 100 ? '✅ Complete' : `${pct}%`);
        return `
          <div class="level-bar-row ${locked ? 'locked' : ''}">
            <span class="level-bar-icon">${lvl.icon}</span>
            <div class="level-bar-info">
              <div class="level-bar-top"><strong>Level ${lvl.id}: ${lvl.name}</strong><span>${status}</span></div>
              <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
            </div>
          </div>`;
      }).join('');

      const badgeRow = document.getElementById('badge-row');
      const earned = new Set((badges || []).map((b) => b.levelId));
      badgeRow.innerHTML = LEVELS.map((lvl) => {
        const has = earned.has(lvl.id);
        return `
          <div class="badge-card ${has ? 'earned' : 'locked'}">
            <div class="badge-icon">${has ? lvl.badgeIcon : '🔒'}</div>
            <div class="badge-name">${lvl.badge}</div>
            <div class="badge-status">${has ? 'Earned!' : 'Locked'}</div>
          </div>`;
      }).join('');
    } catch (err) {
      document.getElementById('dash-error').textContent = 'Could not load your progress. Is the backend running?';
    }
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

    <main class="dashboard">
      <div class="dash-welcome">
        <h2>Welcome, ${user.username}! 👋</h2>
        <p>Here is your AquaQuest adventure so far.</p>
      </div>

      <div id="dash-error" class="error-text"></div>

      <div class="stat-grid">
        <div class="stat-card stat-points"><div class="stat-num" id="stat-points">0</div><div class="stat-label">Total Points</div></div>
        <div class="stat-card stat-lessons"><div class="stat-num" id="stat-lessons">0</div><div class="stat-label">Lessons Done</div></div>
        <div class="stat-card stat-levels"><div class="stat-num" id="stat-levels">0</div><div class="stat-label">Levels Done</div></div>
        <div class="stat-card stat-current"><div class="stat-num" id="stat-current">Level 1</div><div class="stat-label">Current Level</div></div>
      </div>

      <div class="dash-section">
        <h3>Level Progress</h3>
        <div id="level-bars" class="level-bars"></div>
      </div>

      <div class="dash-section">
        <h3>Your Badges</h3>
        <div id="badge-row" class="badge-row"></div>
      </div>

      <div class="dash-actions">
        <button class="btn btn-primary btn-lg" data-nav="/levels">Continue Adventure</button>
      </div>
    </main>
  `;
}
