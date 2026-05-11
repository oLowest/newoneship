import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || '/api/v1'

const client = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
})

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      const refreshToken = localStorage.getItem('refresh_token')
      if (refreshToken) {
        try {
          const res = await axios.post(`${API_BASE}/auth/refresh`, { refresh_token: refreshToken })
          const { access_token } = res.data
          localStorage.setItem('access_token', access_token)
          originalRequest.headers.Authorization = `Bearer ${access_token}`
          return client(originalRequest)
        } catch {
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
          localStorage.removeItem('user')
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(error)
  },
)

export default client

export interface LoginParams {
  email: string
  password: string
}

export interface TokenData {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
}

export async function loginAPI(params: LoginParams): Promise<TokenData> {
  const res = await client.post('/auth/login', params)
  return res.data
}

export async function logoutAPI() {
  const refreshToken = localStorage.getItem('refresh_token')
  await client.post('/auth/logout', { refresh_token: refreshToken || '' })
}

export interface DashboardStats {
  channels: number
  rates: number
  uploads: number
  countries: number
  recentUploads: Array<{
    id: string
    filename: string
    status: string
    total_rows: number
    success_rows: number
    created_at: string
  }>
}

export async function getDashboard(): Promise<DashboardStats> {
  const [chRes, rRes, uRes] = await Promise.all([
    client.get('/shipping/channels'),
    client.get('/admin/rates?page_size=1'),
    client.get('/admin/rates/uploads?page_size=5'),
  ])
  return {
    channels: chRes.data.channels.length,
    rates: rRes.data.total,
    uploads: uRes.data.total,
    countries: 20,
    recentUploads: uRes.data.items.map((i: Record<string, unknown>) => ({
      id: i.id,
      filename: i.filename,
      status: i.status,
      total_rows: i.total_rows,
      success_rows: i.success_rows,
      created_at: i.created_at,
    })),
  }
}

export interface RateCard {
  id: string
  channel_code: string
  channel_name: string
  origin_country: string
  dest_country: string
  weight_min: number
  weight_max: number | null
  base_price: number
  price_per_kg: number
  currency: string
  effective_date: string
  expire_date: string | null
  created_at: string
}

export interface RateListResponse {
  items: RateCard[]
  total: number
  page: number
  page_size: number
}

export async function getRates(params: {
  page?: number
  page_size?: number
  channel_code?: string
  dest_country?: string
}): Promise<RateListResponse> {
  const res = await client.get('/admin/rates', { params })
  return res.data
}

export async function updateRate(id: string, data: Record<string, unknown>) {
  return client.put(`/admin/rates/${id}`, data)
}

export async function deleteRate(id: string) {
  return client.delete(`/admin/rates/${id}`)
}

export async function batchExpireRates(uploadId: string) {
  return client.post('/admin/rates/expire', { upload_id: uploadId })
}

export interface UploadRecord {
  id: string
  filename: string
  uploaded_by_name: string
  status: string
  total_rows: number
  success_rows: number
  error_details: Array<{ row: number; message: string }> | null
  created_at: string
}

export interface UploadListResponse {
  items: UploadRecord[]
  total: number
  page: number
  page_size: number
}

export async function getUploads(params: {
  page?: number
  page_size?: number
}): Promise<UploadListResponse> {
  const res = await client.get('/admin/rates/uploads', { params })
  return res.data
}

export async function uploadExcel(file: File): Promise<{ upload_id: string; message: string }> {
  const formData = new FormData()
  formData.append('file', file)
  const res = await client.post('/admin/rates/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

export async function downloadTemplate(): Promise<Blob> {
  const res = await client.get('/admin/rates/template', { responseType: 'blob' })
  return res.data
}

export interface Channel {
  code: string
  name: string
  type: string
}

export async function getChannels(): Promise<Channel[]> {
  const res = await client.get('/shipping/channels')
  return res.data.channels
}
