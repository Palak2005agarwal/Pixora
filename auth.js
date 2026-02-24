// Handles register/login flows and token storage.
document.addEventListener('DOMContentLoaded', () => {
  const apiMeta = document.querySelector('meta[name="pixora-api-base"]');
  const API_BASE_URL = apiMeta?.content || 'http://127.0.0.1:5000/api';
  const registerForm = document.getElementById('register-form');
  const loginForm = document.getElementById('login-form');
  const messageEl = document.getElementById('auth-message');

  async function postAuth(endpoint, payload) {
    const response = await fetch(`${API_BASE_URL}/auth/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Authentication failed.');
    }
    return data;
  }

  function setSuccess(message) {
    if (!messageEl) return;
    messageEl.textContent = message;
    messageEl.classList.remove('error');
    messageEl.classList.add('success');
  }

  function setError(message) {
    if (!messageEl) return;
    messageEl.textContent = message;
    messageEl.classList.remove('success');
    messageEl.classList.add('error');
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const username = document.getElementById('username')?.value.trim();
      const email = document.getElementById('email')?.value.trim();
      const password = document.getElementById('password')?.value;

      if (!username || !email || !password) {
        setError('Please complete all required fields.');
        return;
      }

      try {
        const data = await postAuth('register', { username, email, password });
        localStorage.setItem('pixora-token', data.token);
        localStorage.setItem('pixora-user', JSON.stringify(data.user));
        setSuccess('Registration successful. Redirecting...');
        window.setTimeout(() => {
          window.location.href = 'index.html';
        }, 600);
      } catch (error) {
        setError(error.message);
      }
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const email = document.getElementById('email')?.value.trim();
      const password = document.getElementById('password')?.value;

      if (!email || !password) {
        setError('Please enter both email and password.');
        return;
      }

      try {
        const data = await postAuth('login', { email, password });
        localStorage.setItem('pixora-token', data.token);
        localStorage.setItem('pixora-user', JSON.stringify(data.user));
        setSuccess('Login successful. Redirecting...');
        window.setTimeout(() => {
          window.location.href = 'index.html';
        }, 600);
      } catch (error) {
        setError(error.message);
      }
    });
  }
});
