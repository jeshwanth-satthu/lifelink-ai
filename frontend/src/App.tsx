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
import FirstAid from './pages/FirstAid'
import SmartHospitals from './pages/SmartHospitals'
import MedicalConsultation from './pages/MedicalConsultation'
import MedicalScanner from './pages/MedicalScanner'
import DocumentReader from './pages/DocumentReader'
import RequireRole from './components/RequireRole'
import { useAuthStore } from './store/authStore'

function DashboardRouter() {
  const { user } = useAuthStore()
  if (user?.role === 'super_admin') return <Dashboard />
  if (['hospital_admin', 'doctor', 'ambulance_driver'].includes(user?.role || '')) return <FieldOpsDashboard />
  return <CitizenDashboard />
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<RequireRole><DashboardRouter /></RequireRole>} />
        <Route path="/medical-consultation" element={<RequireRole><MedicalConsultation /></RequireRole>} />
        <Route path="/medical-scanner" element={<RequireRole><MedicalScanner /></RequireRole>} />
        <Route path="/document-reader" element={<RequireRole><DocumentReader /></RequireRole>} />
        <Route path="/first-aid" element={<RequireRole><FirstAid /></RequireRole>} />
        <Route path="/hospitals-live" element={<RequireRole><SmartHospitals /></RequireRole>} />
        <Route
          path="/hospitals"
          element={
            <RequireRole allowed={['super_admin']}>
              <Hospitals />
            </RequireRole>
          }
        />
        <Route
          path="/responders"
          element={
            <RequireRole allowed={['super_admin']}>
              <Responders />
            </RequireRole>
          }
        />
        <Route path="/map" element={<RequireRole><MapView /></RequireRole>} />
        <Route path="/my-reports" element={<RequireRole><MyReports /></RequireRole>} />
        <Route path="/report" element={<RequireRole><ReportIncident /></RequireRole>} />
        <Route path="/chat" element={<RequireRole><Chatbot /></RequireRole>} />
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
