import { renderHome } from './pages/home.js';
import { renderLogin } from './pages/login.js';
import { renderSignup } from './pages/signup.js';
import { renderDashboard } from './pages/dashboard.js';
import { renderLevels } from './pages/levels.js';
import { renderGame } from './pages/game.js';
import { getSession } from './api.js';

export function router(app) {
  const hash = window.location.hash.slice(1) || '/';
  const [path, queryStr] = hash.split('?');
  const params = new URLSearchParams(queryStr || '');
  const route = { path, params };

  // Routes that require login
  const protectedRoutes = ['/dashboard', '/levels', '/game'];
  if (protectedRoutes.includes(path) && !getSession()) {
    window.location.hash = '/login';
    return;
  }

  let html = '';
  switch (path) {
    case '/':
      html = renderHome();
      break;
    case '/login':
      html = renderLogin();
      break;
    case '/signup':
      html = renderSignup();
      break;
    case '/dashboard':
      html = renderDashboard();
      break;
    case '/levels':
      html = renderLevels();
      break;
    case '/game':
      html = renderGame(route);
      break;
    default:
      html = renderHome();
  }
  app.innerHTML = html;
  attachHandlers(path);
}

// Each page can register an init function on window.__pageInit
function attachHandlers(path) {
  if (typeof window.__pageInit === 'function') {
    window.__pageInit();
    window.__pageInit = null;
  }
}
