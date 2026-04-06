// Handle Auth logic and UI switching
const urlParams = new URLSearchParams(window.location.search);
const currentRole = urlParams.get('role') || 'user'; // admin or user

document.addEventListener('DOMContentLoaded', () => {
  const authTitle = document.getElementById('authTitle');
  const authSubtitle = document.getElementById('authSubtitle');
  const userSwitch = document.getElementById('userSwitch');

  if (currentRole === 'admin') {
    authTitle.innerText = 'Admin Portal';
    authSubtitle.innerText = 'Sign in to manage the library system';
    userSwitch.style.display = 'none';
  } else {
    authTitle.innerText = 'User Portal';
    authSubtitle.innerText = 'Discover your next great read';
    userSwitch.style.display = 'flex';
  }

  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const u = document.getElementById('loginUsername').value;
    const p = document.getElementById('loginPassword').value;

    try {
      const user = Store.validateUser(u, p, currentRole);
      sessionStorage.setItem('lms_current_user', JSON.stringify(user));
      UI.showToast(`Welcome back, ${user.username}!`);
      setTimeout(() => {
        window.location.href = currentRole === 'admin' ? 'admin.html' : 'user.html';
      }, 1000);
    } catch (err) {
      UI.showToast(err.message, 'error');
    }
  });

  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const u = document.getElementById('signupUsername').value;
    const p = document.getElementById('signupPassword').value;

    if(u.length < 3) {
      return UI.showToast('Username must be at least 3 characters', 'error');
    }
    if(p.length < 4) {
      return UI.showToast('Password must be at least 4 characters', 'error');
    }

    try {
      // By default, signing up makes a 'user'
      Store.createUser(u, p, 'user');
      UI.showToast('Account created! Please sign in.', 'success');
      switchForm('login');
      document.getElementById('loginUsername').value = u;
      document.getElementById('loginPassword').value = p;
    } catch (err) {
      UI.showToast(err.message, 'error');
    }
  });
});

function switchForm(type) {
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  const btnLogin = document.getElementById('btnShowLogin');
  const btnSignup = document.getElementById('btnShowSignup');

  if (type === 'login') {
    loginForm.classList.add('active');
    signupForm.classList.remove('active');
    btnLogin.classList.add('active');
    btnSignup.classList.remove('active');
  } else {
    loginForm.classList.remove('active');
    signupForm.classList.add('active');
    btnLogin.classList.remove('active');
    btnSignup.classList.add('active');
  }
}

// Redirect if already logged in? (Optional, skipping for simplicity)
