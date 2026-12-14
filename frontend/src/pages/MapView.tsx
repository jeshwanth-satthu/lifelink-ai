import { useEffect, useMemo, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet'
import L from 'leaflet'
import Layout from '../components/Layout'
import { getMapData } from '../services/map'
import type { MapData, MapHospital, MapIncident, MapResponder } from '../types/map'

interface DispatchRoute {
  incidentId: string
  incidentTitle: string
  status: string
  responderName: string
  hospitalName: string
  inboundPath: [number, number][]
  hospitalPath: [number, number][]
  distanceKm: number
  etaMin: number
}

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

function liveTrackerIcon() {
  return L.divIcon({
    className: '',
    html: `<div style="width:26px;height:26px;background:#00dce5;border:2px solid #0b0e14;border-radius:9999px;display:flex;align-items:center;justify-content:center;box-shadow:0 0 12px rgba(0,220,229,0.95);"><span class="material-symbols-outlined" style="font-size:15px;color:#0b0e14;">ambulance</span></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  })
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

async function fetchOsrmLeg(
  from: [number, number],
  to: [number, number]
): Promise<{ path: [number, number][]; distanceKm: number; durationMin: number }> {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson`
    const resp = await fetch(url)
    if (resp.ok) {
      const json = await resp.json()
      const route = json.routes?.[0]
      if (route?.geometry?.coordinates?.length) {
        const path = route.geometry.coordinates.map(
          ([lng, lat]: [number, number]) => [lat, lng] as [number, number]
        )
        return {
          path,
          distanceKm: route.distance / 1000,
          durationMin: Math.max(1, Math.round(route.duration / 60)),
        }
      }
    }
  } catch {
    // Fallback to direct line when OSRM is unreachable
  }
  const dist = haversineKm(from[0], from[1], to[0], to[1])
  return {
    path: [from, to],
    distanceKm: dist,
    durationMin: Math.max(2, Math.round((dist / 35) * 60)),
  }
}

function interpolateAlongPath(path: [number, number][], progress: number): [number, number] {
  if (path.length === 0) return [17.385044, 78.486671]
  if (path.length === 1) return path[0]
  const clamped = Math.max(0, Math.min(1, progress))
  const exactIndex = clamped * (path.length - 1)
  const idx = Math.floor(exactIndex)
  const frac = exactIndex - idx
  if (idx >= path.length - 1) return path[path.length - 1]
  const [lat1, lng1] = path[idx]
  const [lat2, lng2] = path[idx + 1]
  return [lat1 + (lat2 - lat1) * frac, lng1 + (lng2 - lng1) * frac]
}

function MapController({
  data,
  focusPosition,
}: {
  data: MapData | null
  focusPosition: [number, number] | null
}) {
  const map = useMap()
  const [hasFitted, setHasFitted] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize()
    }, 100)
    return () => clearTimeout(timer)
  }, [map])

  useEffect(() => {
    if (!data || hasFitted) return
    const points: [number, number][] = [
      ...data.incidents.map((i) => [i.latitude, i.longitude] as [number, number]),
      ...data.hospitals.map((h) => [h.latitude, h.longitude] as [number, number]),
      ...data.responders.map((r) => [r.latitude, r.longitude] as [number, number]),
    ].filter(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng))

    if (points.length === 1) {
      map.setView(points[0], 13)
      setHasFitted(true)
    } else if (points.length > 1) {
      map.fitBounds(L.latLngBounds(points), { padding: [50, 50], maxZoom: 14 })
      setHasFitted(true)
    }
  }, [data, hasFitted, map])

  useEffect(() => {
    if (focusPosition) {
      map.setView(focusPosition, 14, { animate: true })
    }
  }, [focusPosition, map])

  return null
}

type MapStyle = 'dark' | 'satellite' | 'street'

export default function MapView() {
  const [data, setData] = useState<MapData | null>(null)
  const [error, setError] = useState('')
  const [focusPosition, setFocusPosition] = useState<[number, number] | null>(null)
  const [mapStyle, setMapStyle] = useState<MapStyle>('dark')
  const [routes, setRoutes] = useState<DispatchRoute[]>([])
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const load = () => getMapData().then(setData).catch(() => setError('Failed to load map data.'))
    load()
    const poll = setInterval(load, 15000)
    return () => clearInterval(poll)
  }, [])

  const dispatchedIncidents = useMemo(
    () =>
      (data?.incidents || []).filter((i) => ['dispatched', 'in_progress'].includes(i.status)),
    [data]
  )

  // Compute live driving routes for dispatched / in_progress incidents
  useEffect(() => {
    if (!data || dispatchedIncidents.length === 0) {
      setRoutes([])
      return
    }

    let cancelled = false

    async function buildRoutes() {
      const hospitals = data?.hospitals || []
      const responders = data?.responders || []

      const built = await Promise.all(
        dispatchedIncidents.map(async (inc: MapIncident) => {
          const hospital: MapHospital | undefined =
            hospitals.find((h) => h.id === inc.assigned_hospital_id) ||
            [...hospitals].sort(
              (a, b) =>
                haversineKm(inc.latitude, inc.longitude, a.latitude, a.longitude) -
                haversineKm(inc.latitude, inc.longitude, b.latitude, b.longitude)
            )[0]

          const responder: MapResponder | undefined =
            responders.find((r) => r.id === inc.assigned_responder_id) ||
            [...responders].sort(
              (a, b) =>
                haversineKm(inc.latitude, inc.longitude, a.latitude, a.longitude) -
                haversineKm(inc.latitude, inc.longitude, b.latitude, b.longitude)
            )[0]

          const incPos: [number, number] = [inc.latitude, inc.longitude]
          const inboundLeg = responder
            ? await fetchOsrmLeg([responder.latitude, responder.longitude], incPos)
            : { path: [incPos], distanceKm: 0, durationMin: 0 }
          const hospitalLeg = hospital
            ? await fetchOsrmLeg(incPos, [hospital.latitude, hospital.longitude])
            : { path: [incPos], distanceKm: 0, durationMin: 0 }

          return {
            incidentId: inc.id,
            incidentTitle: inc.title,
            status: inc.status,
            responderName: responder?.name || 'Dispatch Unit',
            hospitalName: hospital?.name || 'Nearest Trauma Center',
            inboundPath: inboundLeg.path,
            hospitalPath: hospitalLeg.path,
            distanceKm: Number((inboundLeg.distanceKm + hospitalLeg.distanceKm).toFixed(1)),
            etaMin: inboundLeg.durationMin + hospitalLeg.durationMin,
          }
        })
      )

      if (!cancelled) {
        setRoutes(built)
      }
    }

    buildRoutes()
    return () => {
      cancelled = true
    }
  }, [data, dispatchedIncidents])

  // Smooth live-tracking movement along active routes (~2 min per full route)
  useEffect(() => {
    if (routes.length === 0) return
    const timer = setInterval(() => {
      setTick((t) => (t + 1) % 1200)
    }, 100)
    return () => clearInterval(timer)
  }, [routes.length])

  const criticalIncidents = data?.incidents.filter((i) => i.severity === 'high') || []
  const defaultCenter: [number, number] = [17.385044, 78.486671] // fallback: Hyderabad

  return (
    <Layout fullBleed>
      {error && (
        <div className="absolute top-4 left-4 z-20 bg-error-container/20 border border-error/40 text-error text-sm rounded p-3 font-data-readout">
          {error}
        </div>
      )}

      {/* Map Style Switcher */}
      <div className="absolute top-3 left-14 z-10 flex items-center gap-1 bg-surface-container/90 border border-outline-variant rounded p-1 backdrop-blur-sm pointer-events-auto">
        {(
          [
            { id: 'dark', label: 'DARK' },
            { id: 'satellite', label: 'SATELLITE' },
            { id: 'street', label: 'STREET' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setMapStyle(item.id)}
            className={`px-2.5 py-1 rounded text-[10px] font-label-caps transition-colors cursor-pointer ${
              mapStyle === item.id
                ? 'bg-primary-fixed-dim text-on-primary-fixed font-bold'
                : 'text-on-surface-variant hover:text-on-background hover:bg-surface-container-high'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <MapContainer
        center={defaultCenter}
        zoom={12}
        className="absolute inset-0 z-0 h-full w-full"
        style={{ height: '100%', width: '100%', background: '#161B22' }}
      >
        <MapController data={data} focusPosition={focusPosition} />
        {mapStyle === 'dark' && (
          <>
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
              attribution="Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ"
              maxNativeZoom={16}
              maxZoom={18}
            />
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
              maxNativeZoom={16}
              maxZoom={18}
            />
          </>
        )}
        {mapStyle === 'satellite' && (
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            attribution="Tiles &copy; Esri"
            maxNativeZoom={18}
            maxZoom={19}
          />
        )}
        {mapStyle === 'street' && (
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
            maxZoom={19}
          />
        )}

        {/* Live Dispatch Routes & Animated Trackers */}
        {routes.map((route) => {
          const combinedPath = [...route.inboundPath, ...route.hospitalPath]
          const trackerPos = interpolateAlongPath(combinedPath, tick / 1200)
          return (
            <div key={route.incidentId}>
              {route.inboundPath.length > 1 && (
                <Polyline
                  positions={route.inboundPath}
                  pathOptions={{ color: '#00dce5', weight: 3, dashArray: '8 6', opacity: 0.9 }}
                />
              )}
              {route.hospitalPath.length > 1 && (
                <Polyline
                  positions={route.hospitalPath}
                  pathOptions={{ color: '#fdaf00', weight: 3.5, opacity: 0.9 }}
                />
              )}
              <Marker position={trackerPos} icon={liveTrackerIcon()}>
                <Popup>
                  <div className="font-label-caps text-xs space-y-1">
                    <p className="font-bold text-primary-fixed-dim">LIVE ROUTE TRACKING</p>
                    <p>{route.responderName}</p>
                    <p className="text-on-surface-variant">→ {route.hospitalName}</p>
                    <p className="font-data-readout text-[10px]">
                      {route.distanceKm} km · ETA ~{route.etaMin} min
                    </p>
                  </div>
                </Popup>
              </Marker>
            </div>
          )
        })}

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
      <div className="absolute bottom-4 left-4 z-10 bg-surface-container/90 border border-outline-variant rounded p-3 backdrop-blur-sm w-52 pointer-events-auto">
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
            <div className="w-4 border-t-2 border-dashed border-primary-fixed-dim" />
            <span className="font-data-readout text-[10px] text-on-background">Unit → Incident Route</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 border-t-2 border-secondary-container" />
            <span className="font-data-readout text-[10px] text-on-background">Hospital Dispatch Route</span>
          </div>
        </div>
      </div>

      {/* Right Panel: Live Dispatch Tracking & Active Critical */}
      <div className="absolute top-4 right-4 bottom-4 z-10 w-80 flex flex-col bg-surface-container/95 border border-outline-variant rounded backdrop-blur-md overflow-hidden pointer-events-auto">
        <div className="p-3 border-b border-outline-variant bg-surface-container-lowest/50 flex justify-between items-center">
          <h2 className="font-label-caps text-primary-fixed-dim flex items-center gap-2 text-xs">
            <span className="w-2 h-2 rounded-full bg-primary-fixed-dim animate-breath" />
            LIVE DISPATCH ROUTES ({routes.length})
          </h2>
        </div>
        <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-2">
          {routes.map((route) => {
            const inc = data?.incidents.find((i) => i.id === route.incidentId)
            return (
              <button
                key={route.incidentId}
                type="button"
                onClick={() => inc && setFocusPosition([inc.latitude, inc.longitude])}
                className="text-left bg-surface-container-high border border-primary-fixed-dim/50 rounded p-2.5 flex flex-col gap-1 hover:bg-surface-container-highest transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="font-data-readout text-primary-fixed-dim font-bold text-xs">
                    {route.distanceKm} KM · ETA {route.etaMin}M
                  </span>
                  <span className="bg-primary-fixed-dim/15 text-primary-fixed-dim px-1.5 py-0.5 rounded text-[9px] font-label-caps uppercase">
                    {route.status}
                  </span>
                </div>
                <p className="font-label-caps text-[11px] text-on-background line-clamp-1">{route.incidentTitle}</p>
                <p className="font-data-readout text-[10px] text-on-surface-variant">
                  Unit: {route.responderName}
                </p>
                <p className="font-data-readout text-[10px] text-secondary-fixed-dim">
                  Hospital: {route.hospitalName}
                </p>
              </button>
            )
          })}

          <div className="pt-2 mt-1 border-t border-outline-variant">
            <h3 className="font-label-caps text-error flex items-center gap-2 text-xs px-1 mb-2">
              <span className="w-2 h-2 rounded-full bg-error animate-breath" />
              ACTIVE CRITICAL ({criticalIncidents.length})
            </h3>
            {criticalIncidents.length === 0 && (
              <p className="font-data-readout text-on-surface-variant text-xs p-2">No critical incidents active.</p>
            )}
            <div className="flex flex-col gap-2">
              {criticalIncidents.map((incident) => (
                <button
                  key={incident.id}
                  type="button"
                  onClick={() => setFocusPosition([incident.latitude, incident.longitude])}
                  className="text-left bg-surface-container-high border border-error rounded p-2 flex flex-col gap-1.5 relative overflow-hidden hover:bg-surface-container-highest transition-colors cursor-pointer"
                >
                  <div className="absolute top-0 left-0 w-1 h-full bg-error" />
                  <div className="flex justify-between items-start pl-2">
                    <span className="font-data-readout text-error font-bold text-xs">
                      {incident.id.slice(0, 8).toUpperCase()}
                    </span>
                    <span className="bg-error/15 text-error px-1 py-0.5 rounded text-[9px] font-label-caps border border-error/30 uppercase">
                      {incident.status}
                    </span>
                  </div>
                  <p className="font-label-caps text-[11px] text-on-background pl-2">{incident.title}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}
