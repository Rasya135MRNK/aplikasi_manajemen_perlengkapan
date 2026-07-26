import { create } from 'zustand'
import api from '../api/axios'

const DEFAULT_USER = { id: 1, username: 'admin', name: 'Administrator', role: 'admin', isActive: true }

const useAuthStore = create((set) => ({
  user: DEFAULT_USER,
  token: 'bypass',
  loading: false,
  error: null,

  login: async (username, password) => {
    set({ loading: true, error: null })
    try {
      const { data } = await api.post('/auth/login', { username, password })
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      set({ user: data.user, token: data.token, loading: false })
      return true
    } catch (error) {
      const message = error.response?.data?.error || 'Login failed'
      set({ error: message, loading: false })
      return false
    }
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    set({ user: null, token: null })
  },
}))

export default useAuthStore
