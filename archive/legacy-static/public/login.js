/**
 * DRAFFIQ AI - Authentication Frontend
 * Handles: Login, Signup, Google OAuth, Token Management
 */

// Configuration
const API_BASE = '/auth';
const AUTH_TOKEN_KEY = 'draffiq-auth-token';
const REFRESH_TOKEN_KEY = 'draffiq-refresh-token';

// DOM Elements
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const errorMsg = document.getElementById('error-message');
const successMsg = document.getElementById('success-message');
const loadingEl = document.getElementById('loading');
const authSubtitle = document.getElementById('auth-subtitle');
const switchText = document.getElementById('switch-text');

// ===== Utility Functions =====

function showError(message) {
  errorMsg.textContent = message;
  errorMsg.classList.add('show');
  successMsg.classList.remove('show');
  setTimeout(() => errorMsg.classList.remove('show'), 5000);
}

function showSuccess(message) {
  successMsg.textContent = message;
  successMsg.classList.add('show');
  errorMsg.classList.remove('show');
  setTimeout(() => successMsg.classList.remove('show'), 3000);
}

function setLoading(isLoading) {
  loadingEl.style.display = isLoading ? 'block' : 'none';
  loginForm.style.opacity = isLoading ? '0.5' : '1';
  signupForm.style.opacity = isLoading ? '0.5' : '1';
  loginForm.style.pointerEvents = isLoading ? 'none' : 'auto';
  signupForm.style.pointerEvents = isLoading ? 'none' : 'auto';
}

function togglePassword(inputId) {
  const input = document.getElementById(inputId);
  const isPassword = input.type === 'password';
  input.type = isPassword ? 'text' : 'password';
}

function toggleForm() {
  loginForm.style.display = loginForm.style.display === 'none' ? 'block' : 'none';
  signupForm.style.display = signupForm.style.display === 'none' ? 'block' : 'none';

  if (loginForm.style.display === 'block') {
    authSubtitle.textContent = 'התחברות לחשבון שלך';
    switchText.innerHTML = 'אין לך חשבון? <a onclick="toggleForm()">רישום</a>';
  } else {
    authSubtitle.textContent = 'צור חשבון חדש';
    switchText.innerHTML = 'יש לך כבר חשבון? <a onclick="toggleForm()">התחברות</a>';
  }

  errorMsg.classList.remove('show');
  successMsg.classList.remove('show');
}

// ===== API Calls =====

async function login(email, password) {
  try {
    setLoading(true);

    const response = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'ההתחברות נכשלה');
    }

    // Save tokens
    localStorage.setItem(AUTH_TOKEN_KEY, data.authToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);

    showSuccess('התחברות הצליחה! מפנה אותך...');
    setTimeout(() => {
      window.location.href = '/app';
    }, 1500);

  } catch (error) {
    showError(error.message);
  } finally {
    setLoading(false);
  }
}

async function signup(name, email, password, confirmPassword) {
  try {
    if (password !== confirmPassword) {
      throw new Error('הסיסמאות אינן תואמות');
    }

    if (password.length < 8) {
      throw new Error('הסיסמה חייבת להיות לפחות 8 תווים');
    }

    // Backend requirements: uppercase + lowercase + number
    if (!/[A-Z]/.test(password)) {
      throw new Error('הסיסמה חייבת לכלול לפחות אות גדולה באנגלית (A-Z)');
    }
    if (!/[a-z]/.test(password)) {
      throw new Error('הסיסמה חייבת לכלול לפחות אות קטנה באנגלית (a-z)');
    }
    if (!/[0-9]/.test(password)) {
      throw new Error('הסיסמה חייבת לכלול לפחות ספרה אחת (0-9)');
    }

    setLoading(true);

    const response = await fetch(`${API_BASE}/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      // Backend sometimes returns { error, details: [] }
      const details = Array.isArray(data.details) ? data.details.join(' • ') : null;
      throw new Error(details ? `${data.error || 'הרישום נכשל'}: ${details}` : (data.error || 'הרישום נכשל'));
    }

    showSuccess('רישום הצליח! עכשיו בואו נכנסים...');
    setTimeout(() => {
      // Auto-login after signup
      login(email, password);
    }, 1500);

  } catch (error) {
    showError(error.message);
  } finally {
    setLoading(false);
  }
}

async function googleSignIn(credentialResponse) {
  try {
    setLoading(true);

    const response = await fetch(`${API_BASE}/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        token: credentialResponse.credential 
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'התחברות עם Google נכשלה');
    }

    // Save tokens
    localStorage.setItem(AUTH_TOKEN_KEY, data.authToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);

    showSuccess('התחברות הצליחה! מפנה אותך...');
    setTimeout(() => {
      window.location.href = '/app';
    }, 1500);

  } catch (error) {
    showError(error.message);
  } finally {
    setLoading(false);
  }
}

// ===== Google OAuth Callback =====

window.handleCredentialResponse = googleSignIn;

// ===== Form Handlers =====

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  await login(email, password);
});

signupForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const name = document.getElementById('signup-name').value;
  const email = document.getElementById('signup-email').value;
  const password = document.getElementById('signup-password').value;
  const confirmPassword = document.getElementById('signup-confirm').value;

  await signup(name, email, password, confirmPassword);
});

// ===== Token Management =====

function getAuthToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

function getRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

function clearTokens() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

async function refreshAccessToken() {
  try {
    const refreshToken = getRefreshToken();
    if (!refreshToken) throw new Error('No refresh token');

    const response = await fetch(`${API_BASE}/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    });

    const data = await response.json();

    if (!response.ok) {
      clearTokens();
      window.location.href = '/login.html';
      throw new Error('פג תוקף הסדר, בואו נכנסים שוב');
    }

    localStorage.setItem(AUTH_TOKEN_KEY, data.authToken);
    return data.authToken;

  } catch (error) {
    console.error('Token refresh failed:', error);
    clearTokens();
    window.location.href = '/login.html';
  }
}

// ===== Authentication Check =====

function isLoggedIn() {
  return !!getAuthToken();
}

function redirectIfLogged() {
  if (isLoggedIn()) {
    window.location.href = '/app';
  }
}

// Check if already logged in
redirectIfLogged();

// ===== Export for other files =====

window.auth = {
  isLoggedIn,
  getAuthToken,
  getRefreshToken,
  clearTokens,
  refreshAccessToken
};
