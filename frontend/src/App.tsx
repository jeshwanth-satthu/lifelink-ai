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
import DigitalTwin from './pages/DigitalTwin'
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
        <Route path="/dashboard" element={<DashboardRouter />} />
        <Route path="/digital-twin" element={<DigitalTwin />} />
        <Route path="/medical-consultation" element={<MedicalConsultation />} />
        <Route path="/medical-scanner" element={<MedicalScanner />} />
        <Route path="/document-reader" element={<DocumentReader />} />
        <Route path="/first-aid" element={<FirstAid />} />
        <Route path="/hospitals-live" element={<SmartHospitals />} />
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