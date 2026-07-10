export interface User {
  id: string
  name: string
  email: string
  role: string
  phone: string | null
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
  role: string
  phone?: string
}

export interface AuthResponse {
  access_token: string
  token_type: string
  user: User
}