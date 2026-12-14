import { registerUser, saveSession } from '../api.js';

export function renderSignup() {
  window.__pageInit = () => {
    const form = document.getElementById('signup-form');
    const errBox = document.getElementById('signup-error');
    const btn = document.getElementById('signup-btn');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errBox.textContent = '';
      btn.disabled = true;
      btn.textContent = 'Creating account...';
      try {
        const username = document.getElementById('username').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirm = document.getElementById('confirm').value;
        if (password !== confirm) {
          throw new Error('Passwords do not match.');
        }
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters long.');
        }
        const user = await registerUser(username, email, password);
        saveSession(user);
        window.location.hash = '/dashboard';
      } catch (err) {
        errBox.textContent = err.message || 'Signup failed. Please try again.';
        btn.disabled = false;
        btn.textContent = 'Create Account';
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
        <h2>Start Your Adventure!</h2>
        <p class="auth-sub">Create an account to begin saving water.</p>
        <form id="signup-form">
          <label>Username</label>
          <input type="text" id="username" placeholder="Choose a username" required minlength="3" autocomplete="username" />
          <label>Email</label>
          <input type="email" id="email" placeholder="you@example.com" required autocomplete="email" />
          <label>Password</label>
          <input type="password" id="password" placeholder="At least 6 characters" required minlength="6" autocomplete="new-password" />
          <label>Confirm Password</label>
          <input type="password" id="confirm" placeholder="Re-enter password" required minlength="6" autocomplete="new-password" />
          <div id="signup-error" class="error-text"></div>
          <button type="submit" id="signup-btn" class="btn btn-primary btn-block">Create Account</button>
        </form>
        <p class="auth-switch">Already have an account? <a data-nav="/login">Login here</a></p>
      </div>
    </div>
  `;
}
