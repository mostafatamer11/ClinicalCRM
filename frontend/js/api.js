const API_URL = window.API_CONFIG?.baseUrl || 'http://localhost:8000/api/v1';

function getAccessToken() {
  return localStorage.getItem('access_token');
}

function getRefreshToken() {
  return localStorage.getItem('refresh_token');
}

function setTokens(access, refresh) {
  localStorage.setItem('access_token', access);
  localStorage.setItem('refresh_token', refresh);
}

function clearTokens() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
}

async function apiRequest(endpoint, options = {}) {
  const url = `${API_URL}${endpoint}`;
  const token = getAccessToken();
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(url, {
    ...options,
    headers,
  });
  
  if (response.status === 401) {
    clearTokens();
    window.location.href = '/login.html';
    return null;
  }
  
  const data = await response.json();
  return data;
}

const api = {
  auth: {
    async login(email, password) {
      const response = await apiRequest('/auth/login/', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      if (response?.data?.access) {
        setTokens(response.data.access, response.data.refresh);
      }
      return response;
    },
    
    async logout() {
      const refreshToken = getRefreshToken();
      await apiRequest('/auth/logout/', {
        method: 'POST',
        body: JSON.stringify({ refresh: refreshToken }),
      });
      clearTokens();
    },
    
    async me() {
      return apiRequest('/auth/me/');
    },
  },
  
  patients: {
    list(params = {}) {
      const query = new URLSearchParams(params).toString();
      return apiRequest(`/patients/${query ? `?${query}` : ''}`);
    },
    
    get(id) {
      return apiRequest(`/patients/${id}/`);
    },
    
    create(data) {
      return apiRequest('/patients/', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    
    update(id, data) {
      return apiRequest(`/patients/${id}/`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    },
    
    delete(id) {
      return apiRequest(`/patients/${id}/`, {
        method: 'DELETE',
      });
    },
  },
  
  appointments: {
    list(params = {}) {
      const query = new URLSearchParams(params).toString();
      return apiRequest(`/appointments/${query ? `?${query}` : ''}`);
    },
    
    get(id) {
      return apiRequest(`/appointments/${id}/`);
    },
    
    create(data) {
      return apiRequest('/appointments/', {
        method: 'POST',
        body: JSON.stringify({
          patient: data.patientId,
          date: data.date,
          time: data.time,
          type: data.type,
          notes: data.notes,
        }),
      });
    },
    
    update(id, data) {
      return apiRequest(`/appointments/${id}/`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    },
    
    updateStatus(id, status) {
      return apiRequest(`/appointments/${id}/status/`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    },
    
    delete(id) {
      return apiRequest(`/appointments/${id}/`, {
        method: 'DELETE',
      });
    },
  },
  
  leads: {
    list(params = {}) {
      const query = new URLSearchParams(params).toString();
      return apiRequest(`/leads/${query ? `?${query}` : ''}`);
    },
    
    get(id) {
      return apiRequest(`/leads/${id}/`);
    },
    
    create(data) {
      return apiRequest('/leads/', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    
    update(id, data) {
      return apiRequest(`/leads/${id}/`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    },
    
    updateStatus(id, status) {
      return apiRequest(`/leads/${id}/status/`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    },
    
    convert(id) {
      return apiRequest(`/leads/${id}/convert/`, {
        method: 'POST',
      });
    },
    
    delete(id) {
      return apiRequest(`/leads/${id}/`, {
        method: 'DELETE',
      });
    },
  },
  
  dashboard: {
    stats() {
      return apiRequest('/dashboard/stats/');
    },
    
    upcoming() {
      return apiRequest('/dashboard/upcoming/');
    },
    
    recentLeads() {
      return apiRequest('/dashboard/recent-leads/');
    },
  },
};

window.api = api;
window.getAccessToken = getAccessToken;
window.clearTokens = clearTokens;
