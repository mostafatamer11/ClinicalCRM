function checkAuth() {
  const token = getAccessToken();
  const publicPages = ['/login.html'];
  const isPublicPage = publicPages.some(page => window.location.pathname.endsWith(page));
  
  if (!token && !isPublicPage) {
    window.location.href = '/login.html';
    return false;
  }
  
  if (token && isPublicPage) {
    window.location.href = '/';
    return false;
  }
  
  return true;
}

async function login(email, password) {
  try {
    const response = await api.auth.login(email, password);
    if (response?.data) {
      window.location.href = '/';
      return { success: true };
    }
    return { success: false, error: response?.error?.message || 'Login failed' };
  } catch (error) {
    return { success: false, error: 'An error occurred. Please try again.' };
  }
}

async function logout() {
  try {
    await api.auth.logout();
  } catch (error) {
    clearTokens();
  }
  window.location.href = '/login.html';
}

function handleLogoutClick(e) {
  e.preventDefault();
  logout();
}

document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  
  const logoutButtons = document.querySelectorAll('[data-logout]');
  logoutButtons.forEach(btn => {
    btn.addEventListener('click', handleLogoutClick);
  });
});

window.checkAuth = checkAuth;
window.login = login;
window.logout = logout;
