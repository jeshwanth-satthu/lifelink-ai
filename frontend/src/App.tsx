import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import CitizenDashboard from './pages/CitizenDashboard'
import FieldOpsDashboard from './pages/FieldOpsDashboard'
import Hospitals from './pages/Hospitals'
import MapView from './pages/MapView'
import MyReports from './pages/MyReports'
import ReportIncident from './pages/ReportIncident'
import Chatbot from './pages/Chatbot'
import Responders from './pages/Responders'
import RequireRole from './components/RequireRole'
import { useAuthStore } from './store/authStore'

function DashboardRouter() {
  const { user } = useAuthStore()
  if (user?.role === 'government') return <Dashboard />
  if (['hospital', 'ngo', 'volunteer'].includes(user?.role || '')) return <FieldOpsDashboard />
  return <CitizenDashboard />
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<DashboardRouter />} />
        <Route
          path="/hospitals"
          element={
            <RequireRole allowed={['government']}>
              <Hospitals />
            </RequireRole>
          }
        />
        <Route
          path="/responders"
          element={
            <RequireRole allowed={['government']}>
              <Responders />
            </RequireRole>
          }
        />
        <Route path="/map" element={<MapView />} />
        <Route path="/my-reports" element={<MyReports />} />
        <Route path="/report" element={<ReportIncident />} />
        <Route path="/chat" element={<Chatbot />} />
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App