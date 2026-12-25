import { Dog, DoorOpen, Moon, PawPrint, Sun, type LucideIcon } from 'lucide-react'
import type { ServiceType } from '@/shared/types/api'

/** Decoration for the types the API ships with. Administrators can add others, which get a paw. */
const icons: Record<string, LucideIcon> = { WALKING: Dog, HOME_VISIT: DoorOpen, DAYCARE: Sun }

export function ServiceIcon({ type, size = 24 }: { type: Pick<ServiceType, 'code' | 'overnight'>; size?: number }) {
  const Icon = icons[type.code] ?? (type.overnight ? Moon : PawPrint)
  return <Icon size={size} aria-hidden="true" />
}
