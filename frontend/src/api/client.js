
export const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export function getWsUrl(path) {
  if (API_BASE_URL) {
    return `${API_BASE_URL.replace(/^http/, 'ws')}${path}`;
  }
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}${path}`;
}


const TOKEN_KEY = 'skillsphere_jwt';
export const UNAUTHORIZED_EVENT = 'skillsphere:unauthorized';

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
  const res = await fetch(`${API_BASE_URL}/api${path}`, { ...options, headers });
  const data = res.status === 204 ? null : await res.json().catch(() => ({}));
  if (res.status === 401 && !path.startsWith('/auth/')) {
    setToken('');
    window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    throw new Error('Session expired. Please sign in again.');
  }
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data;
}

export const authApi = {
  register: (payload) => apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
};

export const profileApi = {
  getMe: () => apiFetch('/profile/me'),
  updateMe: (payload) => apiFetch('/profile/me', { method: 'PUT', body: JSON.stringify(payload) }),
  addSkill: (payload) => apiFetch('/profile/me/skills', { method: 'POST', body: JSON.stringify(payload) }),
  updateSkillLevel: (skillId, level) =>
    apiFetch(`/profile/me/skills/${skillId}`, { method: 'PATCH', body: JSON.stringify({ level }) }),
  deleteSkill: (skillId) => apiFetch(`/profile/me/skills/${skillId}`, { method: 'DELETE' }),
  addLanguage: (payload) => apiFetch('/profile/me/languages', { method: 'POST', body: JSON.stringify(payload) }),
  deleteLanguage: (languageId) => apiFetch(`/profile/me/languages/${languageId}`, { method: 'DELETE' }),
  addInterest: (interest) => apiFetch('/profile/me/interests', { method: 'POST', body: JSON.stringify({ interest }) }),
  deleteInterest: (interest) =>
    apiFetch(`/profile/me/interests?name=${encodeURIComponent(interest)}`, { method: 'DELETE' }),
  addProject: (payload) => apiFetch('/profile/me/projects', { method: 'POST', body: JSON.stringify(payload) }),
  deleteProject: (projectId) => apiFetch(`/profile/me/projects/${projectId}`, { method: 'DELETE' }),
};

export const discoverApi = {
  list: ({ q = '', level = '', branch = '', page = 0, size = 50 } = {}) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (level && level !== 'All') params.set('level', level);
    if (branch && branch !== 'All') params.set('branch', branch);
    params.set('page', String(page));
    params.set('size', String(size));
    return apiFetch(`/students?${params.toString()}`);
  },
  connect: (studentId) => apiFetch(`/students/${studentId}/connect`, { method: 'POST' }),
  accept: (connectionId) => apiFetch(`/students/connections/${connectionId}/accept`, { method: 'POST' }),
  disconnect: (studentId) => apiFetch(`/students/${studentId}/connect`, { method: 'DELETE' }),
};

export const eventsApi = {
  list: ({ category = '', q = '', page = 0, size = 50 } = {}) => {
    const params = new URLSearchParams();
    if (category && category !== 'All') params.set('category', category);
    if (q) params.set('q', q);
    params.set('page', String(page));
    params.set('size', String(size));
    return apiFetch(`/events?${params.toString()}`);
  },
  create: (payload) => apiFetch('/events', { method: 'POST', body: JSON.stringify(payload) }),
  register: (eventId) => apiFetch(`/events/${eventId}/register`, { method: 'POST' }),
  unregister: (eventId) => apiFetch(`/events/${eventId}/register`, { method: 'DELETE' }),
};

export const teamsApi = {
  list: () => apiFetch('/teams'),
  create: (payload) => apiFetch('/teams', { method: 'POST', body: JSON.stringify(payload) }),
  apply: (teamId) => apiFetch(`/teams/${teamId}/apply`, { method: 'POST' }),
  approve: (teamId, appId) => apiFetch(`/teams/${teamId}/applications/${appId}/approve`, { method: 'POST' }),
  rejectOrRemove: (teamId, appId) => apiFetch(`/teams/${teamId}/applications/${appId}`, { method: 'DELETE' }),
  withdraw: (teamId) => apiFetch(`/teams/${teamId}/apply`, { method: 'DELETE' }),
};

export const projectsApi = {
  list: () => apiFetch('/projects'),
  create: (payload) => apiFetch('/projects', { method: 'POST', body: JSON.stringify(payload) }),
  star: (projectId) => apiFetch(`/projects/${projectId}/star`, { method: 'POST' }),
  unstar: (projectId) => apiFetch(`/projects/${projectId}/star`, { method: 'DELETE' }),
  join: (projectId) => apiFetch(`/projects/${projectId}/join`, { method: 'POST' }),
  leave: (projectId) => apiFetch(`/projects/${projectId}/join`, { method: 'DELETE' }),
  addTask: (projectId, payload) => apiFetch(`/projects/${projectId}/tasks`, { method: 'POST', body: JSON.stringify(payload) }),
  updateTaskStatus: (projectId, taskId, status) =>
    apiFetch(`/projects/${projectId}/tasks/${taskId}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteTask: (projectId, taskId) => apiFetch(`/projects/${projectId}/tasks/${taskId}`, { method: 'DELETE' }),
};

export const communitiesApi = {
  list: () => apiFetch('/communities'),
  create: (payload) => apiFetch('/communities', { method: 'POST', body: JSON.stringify(payload) }),
  join: (communityId) => apiFetch(`/communities/${communityId}/join`, { method: 'POST' }),
  leave: (communityId) => apiFetch(`/communities/${communityId}/join`, { method: 'DELETE' }),
  addPost: (communityId, content) =>
    apiFetch(`/communities/${communityId}/posts`, { method: 'POST', body: JSON.stringify({ content }) }),
  deletePost: (communityId, postId) => apiFetch(`/communities/${communityId}/posts/${postId}`, { method: 'DELETE' }),
};

export const messagesApi = {
  conversations: () => apiFetch('/messages/conversations'),
  sendDirect: (recipientId, body) =>
    apiFetch(`/messages/direct/${recipientId}`, { method: 'POST', body: JSON.stringify({ body }) }),
  sendTeam: (teamId, body) =>
    apiFetch(`/messages/team/${teamId}`, { method: 'POST', body: JSON.stringify({ body }) }),
};
