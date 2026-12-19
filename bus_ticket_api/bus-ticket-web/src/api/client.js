import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL
const api = axios.create({ baseURL: BASE })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let refreshPromise = null

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    const refresh = localStorage.getItem('refresh')
    const isAuthCall = original?.url?.includes('/auth/')

    if (error.response?.status === 401 && refresh && !original._retry && !isAuthCall) {
      original._retry = true
      try {
        refreshPromise =
          refreshPromise ||
          axios
            .post(`${BASE}/auth/token/refresh/`, { refresh })
            .finally(() => { refreshPromise = null })
        const { data } = await refreshPromise
        localStorage.setItem('access', data.access)
        original.headers.Authorization = `Bearer ${data.access}`
        return api(original)
      } catch {
        localStorage.removeItem('access')
        localStorage.removeItem('refresh')
        window.dispatchEvent(new Event('auth:logout'))
      }
    }
    return Promise.reject(error)
  }
)

export default api