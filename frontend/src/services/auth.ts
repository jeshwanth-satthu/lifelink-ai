import { api } from './api'
import type {
  LoginPayload,
  RegisterPayload,
  AuthResponse,
  LoginResponse,
  MfaVerifyPayload,
} from '../types/auth'

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const response = await api.post<LoginResponse>('/auth/login', payload)
  return response.data
}

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>('/auth/register', payload)
  return response.data
}

export async function googleLogin(googleToken: string): Promise<LoginResponse> {
  const response = await api.post<LoginResponse>('/auth/google', { token: googleToken })
  return response.data
}

export async function verifyMfaLogin(payload: MfaVerifyPayload): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>('/auth/mfa/verify-login', payload)
  return response.data
}