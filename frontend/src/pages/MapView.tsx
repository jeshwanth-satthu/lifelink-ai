import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import Layout from '../components/Layout'
import { getMapData } from '../services/map'
import type { MapData } from '../types/map'

function severityColor(severity: string | null) {
  if (severity === 'high') return '#ffb4ab'
  if (severity === 'medium') return '#fdaf00'
  return '#00dce5'
}

function incidentIcon(severity: string | null) {
  const color = severityColor(severity)
  const pulse = severity === 'high' ? 'animation: pulse-crit 2s infinite;' : ''
  return L.divIcon({
    className: '',
    html: `<div style="width:14px;height:14px;border-radius:9999px;background:${color};border:2px solid #0b0e14;box-shadow:0 0 8px ${color}80;${pulse}"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  })
}

function hospitalIcon() {
  return L.divIcon({
    className: '',
    html: `<div style="width:24px;height:24px;background:#272a31;border:1px solid #00dce5;border-radius:4px;display:flex;align-items:center;justify-content:center;box-shadow:0 0 8px rgba(0,220,229,0.5);"><span class="material-symbols-outlined" style="font-size:16px;color:#00dce5;">local_hospital</span></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  })
}

function responderIcon() {
  return L.divIcon({
    className: '',
    html: `<div style="width:20px;height:20px;background:#272a31;border:1px solid #849495;border-radius:9999px;display:flex;align-items:center;justify-content:center;"><span class="material-symbols-outlined" style="font-size:12px;color:#849495;">airport_shuttle</span></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  })
}

export default function MapView() {
  const [data, setData] = useState<MapData | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getMapData().then(setData).catch(() => setError('Failed to load map data.'))
  }, [])

  const criticalIncidents = data?.incidents.filter((i) => i.severity === 'high') || []
  const center: [number, number] =
    data && data.incidents.length > 0
      ? [data.incidents[0].latitude, data.incidents[0].longitude]
      : [17.385044, 78.486671] // fallback: Hyderabad

  return (
    <Layout fullBleed>
      {error && (
        <div className="absolute top-4 left-4 z-20 bg-error-container/20 border border-error/40 text-error text-sm rounded p-3 font-data-readout">
          {error}
        </div>
      )}

      <MapContainer center={center} zoom={12} className="absolute inset-0 z-0" style={{ background: '#161B22' }}>
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; OpenStreetMap contributors &copy; CARTO'
        />

        {data?.incidents.map((incident) => (
          <Marker key={incident.id} position={[incident.latitude, incident.longitude]} icon={incidentIcon(incident.severity)}>
            <Popup>
              <div className="font-label-caps text-xs">
                <p className="font-bold">{incident.title}</p>
                <p className="text-on-surface-variant">{incident.incident_type} · {incident.status}</p>
              </div>
            </Popup>
          </Marker>
        ))}

        {data?.hospitals.map((hospital) => (
          <Marker key={hospital.id} position={[hospital.latitude, hospital.longitude]} icon={hospitalIcon()}>
            <Popup>
              <div className="font-label-caps text-xs">
                <p className="font-bold border-b border-outline-variant pb-1 mb-1">{hospital.name}</p>
                <div className="flex justify-between font-data-readout text-[10px]">
                  <span>ICU:</span><span>{hospital.available_icu_beds}</span>
                </div>
                <div className="flex justify-between font-data-readout text-[10px]">
                  <span>Beds:</span><span>{hospital.available_beds}</span>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {data?.responders.map((responder) => (
          <Marker key={responder.id} position={[responder.latitude, responder.longitude]} icon={responderIcon()}>
            <Popup>
              <div className="font-label-caps text-xs">
                <p className="font-bold">{responder.name}</p>
                <p className="text-on-surface-variant">{responder.department} · {responder.availability}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 z-10 bg-surface-container/90 border border-outline-variant rounded p-3 backdrop-blur-sm w-48 pointer-events-auto">
        <h3 className="font-label-caps text-on-surface-variant mb-2 border-b border-outline-variant pb-1 text-xs">MAP LEGEND</h3>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-error rounded-full" />
            <span className="font-data-readout text-[10px] text-on-background">Critical Incident</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-secondary-container rounded-full" />
            <span className="font-data-readout text-[10px] text-on-background">Moderate Incident</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border border-primary-fixed-dim rounded flex items-center justify-center">
              <span className="material-symbols-outlined text-[10px] text-primary-fixed-dim">local_hospital</span>
            </div>
            <span className="font-data-readout text-[10px] text-on-background">Medical Facility</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 border border-outline rounded-full flex items-center justify-center">
              <span className="material-symbols-outlined text-[8px] text-outline">airport_shuttle</span>
            </div>
            <span className="font-data-readout text-[10px] text-on-background">Responder Unit</span>
          </div>
        </div>
      </div>

      {/* Active Critical Panel */}
      <div className="absolute top-4 right-4 bottom-4 z-10 w-80 flex flex-col bg-surface-container/95 border border-outline-variant rounded backdrop-blur-md overflow-hidden pointer-events-auto">
        <div className="p-3 border-b border-outline-variant bg-surface-container-lowest/50 flex justify-between items-center">
          <h2 className="font-label-caps text-error flex items-center gap-2 text-xs">
            <span className="w-2 h-2 rounded-full bg-error animate-breath" />
            ACTIVE CRITICAL ({criticalIncidents.length})
          </h2>
        </div>
        <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-2">
          {criticalIncidents.length === 0 && (
            <p className="font-data-readout text-on-surface-variant text-xs p-2">No critical incidents active.</p>
          )}
          {criticalIncidents.map((incident) => (
            <div key={incident.id} className="bg-surface-container-high border border-error rounded p-2 flex flex-col gap-2 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-error" />
              <div className="flex justify-between items-start pl-2">
                <span className="font-data-readout text-error font-bold text-sm">
                  {incident.id.slice(0, 8).toUpperCase()}
                </span>
              </div>
              <p className="font-label-caps text-[11px] text-on-background pl-2">{incident.title}</p>
              <div className="flex gap-2 pl-2 mt-1">
                <span className="bg-error/15 text-error px-1 py-0.5 rounded text-[9px] font-label-caps border border-error/30 uppercase">
                  {incident.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  )
}