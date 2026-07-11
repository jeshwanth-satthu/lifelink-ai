import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export default function RequireRole({
  allowed,
  children,
}: {
  allowed: string[]
  children: ReactNode
}) {
  const { user } = useAuthStore()

  if (!user || !allowed.includes(user.role)) {
    return <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}