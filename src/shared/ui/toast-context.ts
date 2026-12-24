import { createContext } from 'react'

export type ToastInput = {
  title: string
  description?: string
  tone?: 'default' | 'error'
}

export type ToastContextValue = {
  push: (toast: ToastInput) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)
