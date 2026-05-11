const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'

export interface ChannelItem {
  code: string
  name: string
  type: string
}

export interface CountryItem {
  code: string
  name_zh: string
  name_en: string
}

export interface ShippingResult {
  channel: string
  channel_code: string
  type: string
  base_price: number
  price_per_kg: number
  total_price: number
  currency: string
}

export interface ShippingCalculateResponse {
  query: { origin_country: string; dest_country: string; weight: number }
  results: ShippingResult[]
}

async function fetchAPI<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    throw new Error(`API Error: ${res.status}`)
  }
  return res.json()
}

export async function getChannels(): Promise<ChannelItem[]> {
  const data = await fetchAPI<{ channels: ChannelItem[] }>('/shipping/channels')
  return data.channels
}

export async function getCountries(): Promise<CountryItem[]> {
  const data = await fetchAPI<{ countries: CountryItem[] }>('/shipping/countries')
  return data.countries
}

export async function calculateShipping(params: {
  origin_country: string
  dest_country: string
  weight: number
  channel_code?: string
}): Promise<ShippingCalculateResponse> {
  return fetchAPI<ShippingCalculateResponse>('/shipping/calculate', {
    method: 'POST',
    body: JSON.stringify(params),
  })
}
