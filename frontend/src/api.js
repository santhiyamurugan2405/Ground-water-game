// Centralized API layer — all backend calls go through here.
// When the Spring Boot backend is running it is used automatically.
// When it is not reachable (e.g. preview without Java/MySQL), a
// localStorage-based fallback provides the same behavior so the
// app never breaks. Progress persists across reloads in both modes.

const BASE_URL = 'http://localhost:8080';

// ---- Local fallback store (only used when backend is unreachable) ----
const STORE_KEY = 'aquaquest_store';

function getStore() {
  const raw = localStorage.getItem(STORE_KEY);
  if (!raw) return { users: [], progress: {}, scores: [], badges: [] };
  try { return JSON.parse(raw); } catch { return { users: [], progress: {}, scores: [], badges: [] }; }
}

function saveStore(store) {
  localStorage.setItem(STORE_KEY, JSON.stringify(store));
}

function seedBadges(store) {
  if (store.badges && store.badges.length === 5) return;
  store.badges = [
    { id: 1, levelId: 1, name: 'Water Saver', icon: '💧' },
    { id: 2, levelId: 2, name: 'Rainwater Hero', icon: '🌧️' },
    { id: 3, levelId: 3, name: 'Water-Smart Farmer', icon: '🌱' },
    { id: 4, levelId: 4, name: 'Water Guardian', icon: '🏙️' },
    { id: 5, levelId: 5, name: 'AquaQuest Champion', icon: '🏆' },
  ];
}

function localRegister(username, email, password) {
  const store = getStore();
  seedBadges(store);
  if (store.users.some((u) => u.email === email)) {
    throw new Error('An account with this email already exists.');
  }
  if (store.users.some((u) => u.username === username)) {
    throw new Error('This username is already taken.');
  }
  const user = {
    id: Date.now(),
    username,
    email,
    createdAt: new Date().toISOString(),
  };
  store.users.push({ ...user, password });
  saveStore(store);
  return user;
}

function localLogin(email, password) {
  const store = getStore();
  seedBadges(store);
  const user = store.users.find((u) => u.email === email);
  if (!user || user.password !== password) {
    throw new Error('Invalid email or password.');
  }
  return { id: user.id, username: user.username, email: user.email, createdAt: user.createdAt };
}

function localGetUser(id) {
  const store = getStore();
  const user = store.users.find((u) => String(u.id) === String(id));
  if (!user) throw new Error('User not found with id ' + id);
  return { id: user.id, username: user.username, email: user.email, createdAt: user.createdAt };
}

function localGetLevels() {
  return [
    { id: 1, name: 'Save Water at Home', badge: 'Water Saver', badgeIcon: '💧', color: '#2ec4f1', icon: '🏠', lessonCount: 5 },
    { id: 2, name: 'Rainwater Harvesting', badge: 'Rainwater Hero', badgeIcon: '🌧️', color: '#4a90d9', icon: '🌧️', lessonCount: 5 },
    { id: 3, name: 'Water-Smart Farming', badge: 'Water-Smart Farmer', badgeIcon: '🌱', color: '#3cb371', icon: '🌱', lessonCount: 5 },
    { id: 4, name: 'Smart Water Cities', badge: 'Water Guardian', badgeIcon: '🏙️', color: '#5b8def', icon: '🏙️', lessonCount: 5 },
    { id: 5, name: 'Drought Challenge', badge: 'AquaQuest Champion', badgeIcon: '🏆', color: '#e67e22', icon: '🌍', lessonCount: 5 },
  ];
}

function localGetProgress(userId) {
  const store = getStore();
  const p = store.progress[String(userId)] || {
    completedLessonsByLevel: {},
    unlockedLevel: 1,
    levelsCompleted: 0,
    lessonsCompleted: 0,
    totalPoints: 0,
  };
  return { userId, ...p };
}

function localSaveProgress(req) {
  const store = getStore();
  const key = String(req.userId);
  const existing = store.progress[key] || {
    completedLessonsByLevel: {},
    unlockedLevel: 1,
    levelsCompleted: 0,
    lessonsCompleted: 0,
    totalPoints: 0,
  };
  const merged = {
    completedLessonsByLevel: { ...existing.completedLessonsByLevel, ...(req.completedLessonsByLevel || {}) },
    unlockedLevel: Math.max(existing.unlockedLevel || 1, req.unlockedLevel || 1),
    levelsCompleted: req.levelsCompleted ?? existing.levelsCompleted ?? 0,
    lessonsCompleted: req.lessonsCompleted ?? existing.lessonsCompleted ?? 0,
    totalPoints: Math.max(existing.totalPoints || 0, req.totalPoints || 0),
  };
  store.progress[key] = merged;
  saveStore(store);
  return { userId: req.userId, ...merged };
}

function localSaveScore(req) {
  const store = getStore();
  store.scores.push({ userId: req.userId, levelId: req.levelId, score: req.score });
  saveStore(store);
}

function localGetBadges() {
  const store = getStore();
  seedBadges(store);
  saveStore(store);
  return store.badges;
}

function localGetUserBadges(userId) {
  const store = getStore();
  seedBadges(store);
  const p = store.progress[String(userId)];
  if (!p || !p.completedLessonsByLevel) return [];
  const earned = [];
  for (const b of store.badges) {
    if ((p.completedLessonsByLevel[String(b.levelId)] || 0) >= 5) {
      earned.push(b);
    }
  }
  return earned;
}

// ---- Request wrapper with fallback ----
let backendAvailable = true;

async function request(path, options = {}, localFallback) {
  if (backendAvailable) {
    const url = `${BASE_URL}${path}`;
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    const config = { ...options, headers };
    try {
      const res = await fetch(url, config);
      let data = null;
      const text = await res.text();
      if (text) {
        try { data = JSON.parse(text); } catch { data = text; }
      }
      if (!res.ok) {
        const message = (data && data.message) ? data.message : (typeof data === 'string' ? data : `Request failed (${res.status})`);
        throw new Error(message);
      }
      return data;
    } catch (err) {
      if (err.message === 'Failed to fetch' || err.message.includes('NetworkError') || err.name === 'TypeError') {
        backendAvailable = false;
      } else {
        throw err;
      }
    }
  }
  // Fallback: backend not reachable
  return localFallback();
}

// ---- Auth / User ----
export async function registerUser(username, email, password) {
  return request('/api/users/register', {
    method: 'POST',
    body: JSON.stringify({ username, email, password }),
  }, () => localRegister(username, email, password));
}

export async function loginUser(email, password) {
  return request('/api/users/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  }, () => localLogin(email, password));
}

export async function getUser(id) {
  return request(`/api/users/${id}`, {}, () => localGetUser(id));
}

// ---- Game ----
export async function getLevels() {
  return request('/api/game/levels', {}, () => localGetLevels());
}

export async function getProgress(userId) {
  return request(`/api/game/progress/${userId}`, {}, () => localGetProgress(userId));
}

export async function saveProgress(payload) {
  return request('/api/game/progress', {
    method: 'POST',
    body: JSON.stringify(payload),
  }, () => localSaveProgress(payload));
}

export async function saveScore(payload) {
  return request('/api/game/score', {
    method: 'POST',
    body: JSON.stringify(payload),
  }, () => localSaveScore(payload));
}

// ---- Badges ----
export async function getBadges() {
  return request('/api/badges', {}, () => localGetBadges());
}

export async function getUserBadges(userId) {
  return request(`/api/badges/user/${userId}`, {}, () => localGetUserBadges(userId));
}

// ---- Session helpers ----
export function saveSession(user) {
  localStorage.setItem('aquaquest_user', JSON.stringify(user));
}

export function getSession() {
  const raw = localStorage.getItem('aquaquest_user');
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export function clearSession() {
  localStorage.removeItem('aquaquest_user');
}
