import { NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

const citizenNavItems = [
  { to: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
  { to: '/digital-twin', icon: 'fingerprint', label: 'AI Digital Twin' },
  { to: '/medical-consultation', icon: 'groups', label: 'AI Medical Team' },
  { to: '/medical-scanner', icon: 'center_focus_strong', label: 'AI Medical Scanner' },
  { to: '/document-reader', icon: 'description', label: 'Document AI Reader' },
  { to: '/first-aid', icon: 'medical_services', label: 'AI First Aid' },
  { to: '/report', icon: 'emergency', label: 'Report Incident' },
  { to: '/my-reports', icon: 'history', label: 'My Reports' },
  { to: '/map', icon: 'map', label: 'Live Map' },
  { to: '/hospitals-live', icon: 'local_hospital', label: 'Smart Hospitals' },
  { to: '/chat', icon: 'smart_toy', label: 'AI Copilot Chat' },
]

const fieldOpsNavItems = [
  { to: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
  { to: '/digital-twin', icon: 'fingerprint', label: 'AI Digital Twin' },
  { to: '/medical-consultation', icon: 'groups', label: 'AI Medical Team' },
  { to: '/medical-scanner', icon: 'center_focus_strong', label: 'AI Medical Scanner' },
  { to: '/document-reader', icon: 'description', label: 'Document AI Reader' },
  { to: '/first-aid', icon: 'medical_services', label: 'AI First Aid' },
  { to: '/report', icon: 'emergency', label: 'Report Incident' },
  { to: '/my-reports', icon: 'history', label: 'My Reports' },
  { to: '/map', icon: 'map', label: 'Live Map' },
  { to: '/hospitals-live', icon: 'local_hospital', label: 'Smart Hospitals' },
  { to: '/chat', icon: 'smart_toy', label: 'AI Copilot Chat' },
]

const govNavItems = [
  { to: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
  { to: '/digital-twin', icon: 'fingerprint', label: 'AI Digital Twin' },
  { to: '/medical-consultation', icon: 'groups', label: 'AI Medical Team' },
  { to: '/medical-scanner', icon: 'center_focus_strong', label: 'AI Medical Scanner' },
  { to: '/document-reader', icon: 'description', label: 'Document AI Reader' },
  { to: '/first-aid', icon: 'medical_services', label: 'AI First Aid' },
  { to: '/report', icon: 'emergency', label: 'Report Incident' },
  { to: '/my-reports', icon: 'history', label: 'My Reports' },
  { to: '/map', icon: 'map', label: 'Live Map' },
  { to: '/hospitals-live', icon: 'local_hospital', label: 'Smart Hospitals' },
  { to: '/chat', icon: 'smart_toy', label: 'AI Copilot Chat' },
  { to: '/hospitals', icon: 'admin_panel_settings', label: 'Manage Hospitals' },
  { to: '/responders', icon: 'support_agent', label: 'Responders' },
]

function getNavItems(role: string | undefined) {
  if (role === 'super_admin') return govNavItems
  if (['hospital_admin', 'doctor', 'ambulance_driver'].includes(role || '')) return fieldOpsNavItems
  return citizenNavItems
}

export default function Sidebar() {
  const navigate = useNavigate()
  const { logout, user } = useAuthStore()

  const navItems = getNavItems(user?.role)

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <nav className="bg-surface-container-lowest fixed left-0 top-0 h-full w-64 border-r border-outline-variant flex-col z-40 hidden md:flex">
      <div className="p-6 border-b border-outline-variant mb-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-2 h-2 rounded-full bg-primary-fixed-dim animate-breath" />
          <h1 className="font-label-caps text-primary-fixed-dim uppercase text-xs tracking-wider">LifeLink AI</h1>
        </div>
        <p className="font-data-readout text-outline text-xs">MISSION CONTROL</p>
      </div>

      <div className="flex-1 overflow-y-auto px-2 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-4 px-4 py-3 border-l-4 transition-all duration-200 font-label-caps text-xs tracking-wider ${
                isActive
                  ? 'bg-surface-container-high text-primary-fixed-dim border-primary-fixed-dim shadow-[0_0_8px_rgba(0,220,229,0.3)]'
                  : 'text-on-surface-variant border-transparent hover:text-on-surface hover:bg-surface-container-low'
              }`
            }
          >
            <span className="material-symbols-outlined">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </div>

      <div className="p-4 border-t border-outline-variant space-y-1">
        <button
          onClick={handleLogout}
          className="mt-4 w-full flex items-center justify-center gap-2 bg-surface-container-low hover:bg-surface-container-high text-error border border-outline-variant px-4 py-2 font-label-caps text-xs tracking-wider transition-colors"
        >
          LOGOUT
        </button>
      </div>
    </nav>
  )
}