const apiPresets = {
  health: { label: 'Health check', method: 'GET', path: '/health', body: '' },
  root: { label: 'Service root', method: 'GET', path: '/', body: '' },
  login: {
    label: 'Login', method: 'POST', path: '/auth/login',
    body: '{\n  "email": "sam@example.com",\n  "password": "password123"\n}',
  },
  register: {
    label: 'Register', method: 'POST', path: '/auth/register',
    body: '{\n  "name": "Sam Example",\n  "email": "sam@example.com",\n  "password": "password123"\n}',
  },
  github: { label: 'GitHub login placeholder', method: 'POST', path: '/auth/login-github', body: '' },
  refresh: {
    label: 'Refresh access token', method: 'POST', path: '/auth/refresh-token',
    body: '{\n  "refreshToken": "paste-refresh-token-here"\n}',
  },
  reset: {
    label: 'Reset password placeholder', method: 'POST', path: '/auth/reset-password',
    body: '{\n  "email": "sam@example.com"\n}',
  },
  profile: { label: 'Profile', method: 'GET', path: '/auth/profile', body: '' },
  logout: { label: 'Logout', method: 'POST', path: '/auth/logout', body: '{}' },
}

export default apiPresets
