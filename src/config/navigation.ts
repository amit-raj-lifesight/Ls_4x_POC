/**
 * Single source of truth for sidebar navigation.
 * Add a route file + nav entry here — no scattered path strings.
 */

export interface NavItem {
  label: string
  icon: string
  to: '/dashboard' | '/dashboard/planner' | '/dashboard/activations' | '/models' | '/attribution'
}

export const navSections: Record<string, NavItem[]> = {
  ACTION: [
    { label: 'Cockpit', icon: '⊞', to: '/dashboard' },
    { label: 'Planner', icon: '◈', to: '/dashboard/planner' },
    { label: 'Activations', icon: '◎', to: '/dashboard/activations' },
  ],
  LAB: [
    { label: 'Attribution', icon: '⊕', to: '/attribution' },
    { label: 'Models', icon: '⊙', to: '/models' },
    { label: 'Experiments', icon: '⊗', to: '/dashboard' },
  ],
  CONTEXT: [
    { label: 'Brain', icon: '◉', to: '/dashboard' },
  ],
  HUB: [
    { label: 'Creatives', icon: '◈', to: '/dashboard' },
    { label: 'Profiles', icon: '◎', to: '/dashboard' },
    { label: 'Segments', icon: '◐', to: '/dashboard' },
  ],
  SYSTEM: [
    { label: 'Data', icon: '◯', to: '/dashboard' },
    { label: 'Agents', icon: '⊕', to: '/dashboard' },
    { label: 'Config', icon: '⊗', to: '/dashboard' },
  ],
}
