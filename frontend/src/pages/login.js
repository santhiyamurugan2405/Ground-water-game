import { loginUser, saveSession } from '../api.js';

export function renderLogin() {
  window.__pageInit = () => {
    const form = document.getElementById('login-form');
    const errBox = document.getElementById('login-error');
    const btn = document.getElementById('login-btn');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errBox.textContent = '';
      btn.disabled = true;
      btn.textContent = 'Logging in...';
      try {
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const user = await loginUser(email, password);
        saveSession(user);
        window.location.hash = '/dashboard';
      } catch (err) {
        errBox.textContent = err.message || 'Login failed. Please try again.';
        btn.disabled = false;
        btn.textContent = 'Login';
      }
    });

    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => { window.location.hash = btn.dataset.nav; });
    });
  };

  return `
    <div class="auth-wrap">
      <div class="auth-card">
        <div class="auth-logo">💧</div>
        <h2>Welcome Back!</h2>
        <p class="auth-sub">Log in to continue your AquaQuest adventure.</p>
        <form id="login-form">
          <label>Email</label>
          <input type="email" id="email" placeholder="you@example.com" required autocomplete="email" />
          <label>Password</label>
          <input type="password" id="password" placeholder="Your password" required autocomplete="current-password" />
          <div id="login-error" class="error-text"></div>
          <button type="submit" id="login-btn" class="btn btn-primary btn-block">Login</button>
        </form>
        <p class="auth-switch">New to AquaQuest? <a data-nav="/signup">Create an account</a></p>
      </div>
    </div>
  `;
}
