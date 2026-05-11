interface User {
  id: string
  email: string
  full_name: string
  role: string
}

export function setAuth(tokenData: { access_token: string; refresh_token: string }) {
  localStorage.setItem('access_token', tokenData.access_token)
  localStorage.setItem('refresh_token', tokenData.refresh_token)
}

export function clearAuth() {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
  localStorage.removeItem('user')
}

export function getAccessToken(): string | null {
  return localStorage.getItem('access_token')
}

export function isAuthenticated(): boolean {
  return !!getAccessToken()
}

export function setUser(user: User) {
  localStorage.setItem('user', JSON.stringify(user))
}

export function getUser(): User | null {
  const raw = localStorage.getItem('user')
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function decodeJWT(token: string): User | null {
  try {
    const payload = token.split('.')[1]
    const decoded = JSON.parse(atob(payload))
    return {
      id: decoded.sub,
      email: '',
      full_name: '',
      role: decoded.role || 'staff',
    }
  } catch {
    return null
  }
}
