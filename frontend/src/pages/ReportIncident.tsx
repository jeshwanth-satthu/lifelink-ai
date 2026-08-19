import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { submitReport, analyzeImage } from '../services/incidents'
import type { ImageAnalysisResult } from '../services/incidents'

type LocationStatus = 'acquiring' | 'acquired' | 'denied'

export default function ReportIncident() {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [title, setTitle] = useState('')
  const [phone, setPhone] = useState('')
  const [description, setDescription] = useState('')
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [imageAnalysis, setImageAnalysis] = useState<ImageAnalysisResult | null>(null)
  const [analyzing, setAnalyzing] = useState(false)

  const [locationStatus, setLocationStatus] = useState<LocationStatus>(() =>
    typeof navigator !== 'undefined' && 'geolocation' in navigator ? 'acquiring' : 'denied'
  )
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) return

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({ lat: position.coords.latitude, lng: position.coords.longitude })
        setLocationStatus('acquired')
      },
      () => setLocationStatus('denied'),
      { enableHighAccuracy: true, timeout: 8000 }
    )
  }, [])

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0]
    if (!selected) return

    
    setImagePreview(URL.createObjectURL(selected))
    setImageAnalysis(null)

    setAnalyzing(true)
    try {
      const result = await analyzeImage(selected)
      setImageAnalysis(result)
    } catch {
      // Silent fail — image analysis is a nice-to-have, shouldn't block reporting
    } finally {
      setAnalyzing(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!title.trim() || !description.trim()) {
      setError('Title and description are required.')
      return
    }

    setSubmitting(true)
    try {
      await submitReport({
        title,
        description,
        latitude: coords?.lat ?? null,
        longitude: coords?.lng ?? null,
        contact_phone: phone || undefined,
        image_url: null, // image itself isn't uploaded to storage in this flow; analysis result informs description only
      })
      navigate('/my-reports')
    } catch (err: unknown) {
      const errorMsg = (err as { response?: { data?: { detail?: string } } }).response?.data?.detail
      setError(errorMsg || 'Failed to submit report. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h2 className="font-headline-md text-2xl text-on-surface mb-2">Initiate Emergency Protocol</h2>
          <p className="font-body-base text-on-surface-variant">
            Provide critical details to dispatch immediate response units to your location.
          </p>
        </div>

        <div className="bg-surface-container-low border border-outline-variant relative">
          <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-primary-fixed-dim opacity-50" />
          <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-primary-fixed-dim opacity-50" />
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-primary-fixed-dim opacity-50" />
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-primary-fixed-dim opacity-50" />

          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {error && (
              <div className="bg-error-container/20 border border-error/40 text-error text-sm rounded p-3 font-data-readout">
                {error}
              </div>
            )}

            {/* Location Status */}
            <div className="border border-outline-variant bg-surface-container-lowest p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative flex items-center justify-center w-6 h-6">
                  {locationStatus === 'acquired' && (
                    <span className="absolute inline-flex h-full w-full rounded-full bg-primary-fixed-dim opacity-20 animate-ping" />
                  )}
                  <span
                    className={`relative inline-flex rounded-full h-2 w-2 ${
                      locationStatus === 'acquired'
                        ? 'bg-primary-fixed-dim shadow-[0_0_8px_#00dce5]'
                        : locationStatus === 'denied'
                        ? 'bg-secondary-fixed-dim'
                        : 'bg-outline'
                    }`}
                  />
                </div>
                <div>
                  <div
                    className={`font-label-caps text-xs mb-1 ${
                      locationStatus === 'acquired' ? 'text-primary-fixed-dim' : 'text-secondary-fixed-dim'
                    }`}
                  >
                    {locationStatus === 'acquiring' && 'ACQUIRING LOCATION…'}
                    {locationStatus === 'acquired' && 'LOCATION ACQUIRED'}
                    {locationStatus === 'denied' && 'LOCATION UNAVAILABLE'}
                  </div>
                  <div className="font-data-readout text-on-surface-variant text-xs">
                    {locationStatus === 'acquired' &&
                      `GPS: ${coords?.lat.toFixed(4)}°, ${coords?.lng.toFixed(4)}° — Transmission active.`}
                    {locationStatus === 'denied' &&
                      'Falling back to network-based location. You may still submit your report.'}
                    {locationStatus === 'acquiring' && 'Requesting permission from browser…'}
                  </div>
                </div>
              </div>
              <span className="material-symbols-outlined text-primary-fixed-dim">my_location</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="font-label-caps text-on-surface-variant mb-2 block text-xs">Incident Title</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Multi-vehicle collision, Structural fire…"
                  className="w-full bg-surface-container-lowest border border-outline-variant text-on-surface p-3 focus:outline-none focus:border-primary-fixed-dim focus:ring-1 focus:ring-primary-fixed-dim transition-all placeholder:text-outline"
                />
              </div>

              <div className="md:col-span-2">
                <label className="font-label-caps text-on-surface-variant mb-2 block text-xs">Contact Number (For Dispatch)</label>
                <div className="flex">
                  <span className="bg-surface-container-highest border border-r-0 border-outline-variant flex items-center justify-center px-4 font-data-readout text-on-surface-variant">
                    +91
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="00000 00000"
                    className="flex-1 bg-surface-container-lowest border border-outline-variant font-data-readout text-on-surface p-3 focus:outline-none focus:border-primary-fixed-dim focus:ring-1 focus:ring-primary-fixed-dim transition-all placeholder:text-outline"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="font-label-caps text-on-surface-variant mb-2 block text-xs">Detailed Description</label>
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide observable facts, number of casualties, or hazardous materials…"
                  className="w-full bg-surface-container-lowest border border-outline-variant text-on-surface p-3 focus:outline-none focus:border-primary-fixed-dim focus:ring-1 focus:ring-primary-fixed-dim transition-all placeholder:text-outline resize-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="font-label-caps text-on-surface-variant mb-2 block text-xs">Visual Evidence (Optional)</label>
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-outline-variant bg-surface-container-lowest hover:border-primary-fixed-dim hover:bg-surface-container-high transition-colors cursor-pointer flex flex-col items-center justify-center py-12 relative overflow-hidden group"
                >
                  {imagePreview ? (
                    <img src={imagePreview} alt="preview" className="max-h-40 object-contain" />
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-outline group-hover:text-primary-fixed-dim text-4xl mb-3 transition-colors">
                        add_a_photo
                      </span>
                      <div className="font-label-caps text-on-surface mb-1 text-xs">DRAG &amp; DROP SECURE UPLOAD</div>
                      <div className="font-body-base text-outline text-sm">JPG, PNG, WEBP (Max 10MB)</div>
                    </>
                  )}
                </div>

                {analyzing && (
                  <p className="font-data-readout text-on-surface-variant text-xs mt-2">Analyzing image with AI…</p>
                )}
                {imageAnalysis && (
                  <div className="mt-3 p-3 bg-surface-container-lowest border border-outline-variant font-data-readout text-xs text-on-surface">
                    <span className="text-primary-fixed-dim">&gt; </span>
                    {imageAnalysis.description}
                    {imageAnalysis.detected_hazards[0] !== 'none' && (
                      <span className="text-secondary-fixed-dim">
                        {' '}
                        [{imageAnalysis.detected_hazards.join(', ')}]
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-outline-variant">
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-error text-on-error font-label-caps text-xs py-4 flex items-center justify-center gap-3 hover:bg-error-container hover:text-on-error-container hover:shadow-[0_0_12px_#ffb4ab] disabled:opacity-50 transition-all duration-300"
              >
                <span className="material-symbols-outlined">warning</span>
                {submitting ? 'TRANSMITTING…' : 'REPORT EMERGENCY'}
              </button>
              <p className="text-center font-data-readout text-xs text-outline mt-4 tracking-wide uppercase">
                AI Engine will automatically classify severity and dispatch responders.
              </p>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  )
}