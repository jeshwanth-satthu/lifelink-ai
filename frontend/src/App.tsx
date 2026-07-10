import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Hospitals from './pages/Hospitals'
import MapView from './pages/MapView'
import MyReports from './pages/MyReports'
import ReportIncident from './pages/ReportIncident'
import Chatbot from './pages/Chatbot'
import Responders from './pages/Responders'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/hospitals" element={<Hospitals />} />
        <Route path="/map" element={<MapView />} />
        <Route path="/my-reports" element={<MyReports />} />
        <Route path="/report-incident" element={<ReportIncident />} />
        <Route path="/chatbot" element={<Chatbot />} />
        <Route path="/responders" element={<Responders />} />
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App