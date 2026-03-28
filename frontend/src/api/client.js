const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'

function filterParams(params) {
  return Object.fromEntries(
    Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')
  )
}

function getAccessToken() {
  return localStorage.getItem('access_token')
}

function getRefreshToken() {
  return localStorage.getItem('refresh_token')
}

function setTokens(access, refresh) {
  localStorage.setItem('access_token', access)
  localStorage.setItem('refresh_token', refresh)
}

function clearTokens() {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
}

async function apiRequest(endpoint, options = {}) {
  const url = `${API_URL}${endpoint}`
  const token = getAccessToken()

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const response = await fetch(url, {
    ...options,
    headers,
  })

  if (response.status === 401) {
    clearTokens()
    window.location.href = '/login'
    return null
  }

  const data = await response.json()

  if (!response.ok) {
    const error = new Error(data?.error?.message || data?.message || 'Request failed')
    error.response = data
    error.status = response.status
    throw error
  }

  return data
}

const api = {
  auth: {
    async login(email, password) {
      const response = await apiRequest('/auth/login/', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      if (response?.data?.access) {
        setTokens(response.data.access, response.data.refresh)
      }
      return response
    },

    async logout() {
      const refreshToken = getRefreshToken()
      await apiRequest('/auth/logout/', {
        method: 'POST',
        body: JSON.stringify({ refresh: refreshToken }),
      })
      clearTokens()
    },

    async me() {
      return apiRequest('/auth/me/')
    },
  },

  patients: {
    list(params = {}) {
      const query = new URLSearchParams(filterParams(params)).toString()
      return apiRequest('/patients/' + (query ? '?' + query : ''))
    },

    get(id) {
      return apiRequest('/patients/' + id + '/')
    },

    create(data) {
      return apiRequest('/patients/', {
        method: 'POST',
        body: JSON.stringify(data),
      })
    },

    quickCreate(data) {
      return apiRequest('/patients/quick_create/', {
        method: 'POST',
        body: JSON.stringify(data),
      })
    },

    update(id, data) {
      return apiRequest('/patients/' + id + '/', {
        method: 'PUT',
        body: JSON.stringify(data),
      })
    },

    delete(id) {
      return apiRequest('/patients/' + id + '/', {
        method: 'DELETE',
      })
    },
  },

  appointments: {
    list(params = {}) {
      const query = new URLSearchParams(filterParams(params)).toString()
      return apiRequest('/appointments/' + (query ? '?' + query : ''))
    },

    get(id) {
      return apiRequest('/appointments/' + id + '/')
    },

    create(data) {
      return apiRequest('/appointments/', {
        method: 'POST',
        body: JSON.stringify({
          patient: data.patientId,
          date: data.date,
          time: data.time,
          type: data.type,
          duration: data.duration || null,
          notes: data.notes,
        }),
      })
    },

    update(id, data) {
      return apiRequest('/appointments/' + id + '/', {
        method: 'PUT',
        body: JSON.stringify({
          patient: data.patientId || data.patient,
          date: data.date,
          time: data.time,
          type: data.type,
          duration: data.duration || null,
          notes: data.notes,
        }),
      })
    },

    updateStatus(id, status) {
      return apiRequest('/appointments/' + id + '/status/', {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
    },

    reschedule(id, data) {
      return apiRequest('/appointments/' + id + '/reschedule/', {
        method: 'PATCH',
        body: JSON.stringify(data),
      })
    },

    findAvailableTime(data) {
      return apiRequest('/appointments/find_available_time/', {
        method: 'POST',
        body: JSON.stringify(data),
      })
    },

    dayView(date) {
      return apiRequest('/day/?date=' + date)
    },

    delete(id) {
      return apiRequest('/appointments/' + id + '/', {
        method: 'DELETE',
      })
    },
  },

  officeHours: {
    list() {
      return apiRequest('/office-hours/')
    },

    get(id) {
      return apiRequest('/office-hours/' + id + '/')
    },

    create(data) {
      return apiRequest('/office-hours/', {
        method: 'POST',
        body: JSON.stringify(data),
      })
    },

    update(id, data) {
      return apiRequest('/office-hours/' + id + '/', {
        method: 'PUT',
        body: JSON.stringify(data),
      })
    },

    delete(id) {
      return apiRequest('/office-hours/' + id + '/', {
        method: 'DELETE',
      })
    },
  },

  availableSlots: {
    get(date) {
      return apiRequest('/available-slots/?date=' + date)
    },
  },

  leads: {
    list(params = {}) {
      const query = new URLSearchParams(filterParams(params)).toString()
      return apiRequest('/leads/' + (query ? '?' + query : ''))
    },

    get(id) {
      return apiRequest('/leads/' + id + '/')
    },

    create(data) {
      return apiRequest('/leads/', {
        method: 'POST',
        body: JSON.stringify(data),
      })
    },

    update(id, data) {
      return apiRequest('/leads/' + id + '/', {
        method: 'PUT',
        body: JSON.stringify(data),
      })
    },

    updateStatus(id, status) {
      return apiRequest('/leads/' + id + '/status/', {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
    },

    convert(id) {
      return apiRequest('/leads/' + id + '/convert/', {
        method: 'POST',
      })
    },

    delete(id) {
      return apiRequest('/leads/' + id + '/', {
        method: 'DELETE',
      })
    },
  },

  dashboard: {
    stats() {
      return apiRequest('/dashboard/stats/')
    },

    upcoming() {
      return apiRequest('/dashboard/upcoming/')
    },

    pending() {
      return apiRequest('/dashboard/pending/')
    },

    confirmed() {
      return apiRequest('/dashboard/confirmed/')
    },

    recentLeads() {
      return apiRequest('/dashboard/recent-leads/')
    },
  },
}

export { api, getAccessToken, getRefreshToken, setTokens, clearTokens }
