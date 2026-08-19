import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

export type BodyRegion = 'head' | 'chest' | 'abdomen' | 'left_arm' | 'right_arm' | 'left_leg' | 'right_leg'
export type HealthStatus = 'green' | 'blue' | 'yellow' | 'red'

export interface BodyRegionState {
  region: BodyRegion
  name: string
  status: HealthStatus
  title: string
  details: string
  vitals: string
}

interface Human3DModelProps {
  bodyStates?: Partial<Record<BodyRegion, HealthStatus>>
  onSelectRegion?: (region: BodyRegionState) => void
  selectedRegion?: BodyRegion | null
  autoRotate?: boolean
}

const REGION_METADATA: Record<BodyRegion, { name: string; defaultTitle: string }> = {
  head: { name: 'Neural & Cranial Head', defaultTitle: 'Cerebral Activity & EEG' },
  chest: { name: 'Cardiopulmonary Chest', defaultTitle: 'Heart Rate & Lung Perfusion' },
  abdomen: { name: 'Abdominal & Core', defaultTitle: 'Gastrointestinal & Renal Status' },
  left_arm: { name: 'Left Upper Extremity', defaultTitle: 'Brachial Artery & Pulse' },
  right_arm: { name: 'Right Upper Extremity', defaultTitle: 'Radial Telemetry & Reflexes' },
  left_leg: { name: 'Left Lower Extremity', defaultTitle: 'Femoral Circulation & Biomechanics' },
  right_leg: { name: 'Right Lower Extremity', defaultTitle: 'Lower Skeletal Alignment' },
}

const STATUS_COLORS: Record<HealthStatus, { hex: number; css: string; glow: string; label: string }> = {
  green: { hex: 0x10b981, css: '#10b981', glow: 'rgba(16, 185, 129, 0.4)', label: 'OPTIMAL / HEALTHY' },
  blue: { hex: 0x00e5ff, css: '#00e5ff', glow: 'rgba(0, 229, 255, 0.4)', label: 'TELEMETRY SYNCING' },
  yellow: { hex: 0xffd166, css: '#ffd166', glow: 'rgba(255, 209, 102, 0.4)', label: 'MODERATE WARNING' },
  red: { hex: 0xff2a55, css: '#ff2a55', glow: 'rgba(255, 42, 85, 0.6)', label: 'CRITICAL INJURY' },
}

export default function Human3DModel({
  bodyStates = {},
  onSelectRegion,
  selectedRegion,
  autoRotate = true,
}: Human3DModelProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const humanGroupRef = useRef<THREE.Group | null>(null)
  const bodyMeshesRef = useRef<Map<BodyRegion, THREE.Mesh[]>>(new Map())
  const wireframeMeshesRef = useRef<Map<BodyRegion, THREE.LineSegments[]>>(new Map())
  const scanLineRef = useRef<THREE.Mesh | null>(null)
  const hudRing1Ref = useRef<THREE.Group | null>(null)
  const hudRing2Ref = useRef<THREE.Group | null>(null)

  const [activeRegion, setActiveRegion] = useState<BodyRegion>('chest')

  // Mouse interaction state
  const isDragging = useRef(false)
  const previousMousePosition = useRef({ x: 0, y: 0 })
  const rotationVel = useRef({ x: 0, y: 0.005 })

  // Effective body region statuses merged with defaults
  const currentStates: Record<BodyRegion, HealthStatus> = {
    head: bodyStates.head || 'green',
    chest: bodyStates.chest || 'green',
    abdomen: bodyStates.abdomen || 'blue',
    left_arm: bodyStates.left_arm || 'green',
    right_arm: bodyStates.right_arm || 'green',
    left_leg: bodyStates.left_leg || 'green',
    right_leg: bodyStates.right_leg || 'green',
  }

  useEffect(() => {
    if (selectedRegion) {
      setActiveRegion(selectedRegion)
    }
  }, [selectedRegion])

  // Initialize Three.js Scene
  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const width = container.clientWidth || 320
    const height = container.clientHeight || 450

    // 1. Scene setup
    const scene = new THREE.Scene()
    sceneRef.current = scene

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000)
    camera.position.set(0, 0, 8.5)

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    rendererRef.current = renderer
    container.appendChild(renderer.domElement)

    // 4. Ambient & Directional Lights
    const ambientLight = new THREE.AmbientLight(0x0f2027, 2.5)
    scene.add(ambientLight)

    const mainLight = new THREE.DirectionalLight(0x00e5ff, 2)
    mainLight.position.set(5, 10, 7)
    scene.add(mainLight)

    const backLight = new THREE.DirectionalLight(0xff0055, 1)
    backLight.position.set(-5, -5, -5)
    scene.add(backLight)

    // 5. Human Body Group
    const humanGroup = new THREE.Group()
    humanGroup.position.set(0, -0.2, 0)
    scene.add(humanGroup)
    humanGroupRef.current = humanGroup

    const meshesMap = new Map<BodyRegion, THREE.Mesh[]>()
    const wireframesMap = new Map<BodyRegion, THREE.LineSegments[]>()

    // Helper to build body parts
    const addBodyPart = (
      region: BodyRegion,
      geometries: THREE.BufferGeometry[],
      positions: [number, number, number][],
      rotations?: [number, number, number][]
    ) => {
      const regionMeshes: THREE.Mesh[] = []
      const regionWireframes: THREE.LineSegments[] = []

      const colorInfo = STATUS_COLORS[currentStates[region]]

      geometries.forEach((geo, idx) => {
        const material = new THREE.MeshPhongMaterial({
          color: colorInfo.hex,
          emissive: colorInfo.hex,
          emissiveIntensity: 0.35,
          transparent: true,
          opacity: 0.65,
          shininess: 90,
          wireframe: false,
        })

        const mesh = new THREE.Mesh(geo, material)
        const pos = positions[idx] || [0, 0, 0]
        mesh.position.set(pos[0], pos[1], pos[2])

        if (rotations && rotations[idx]) {
          const rot = rotations[idx]
          mesh.rotation.set(rot[0], rot[1], rot[2])
        }

        mesh.userData = { region }
        humanGroup.add(mesh)
        regionMeshes.push(mesh)

        // Add sci-fi outer wireframe contour
        const wireGeo = new THREE.WireframeGeometry(geo)
        const wireMat = new THREE.LineBasicMaterial({
          color: colorInfo.hex,
          transparent: true,
          opacity: 0.4,
        })
        const wireframe = new THREE.LineSegments(wireGeo, wireMat)
        wireframe.position.copy(mesh.position)
        wireframe.rotation.copy(mesh.rotation)
        wireframe.scale.set(1.03, 1.03, 1.03)
        humanGroup.add(wireframe)
        regionWireframes.push(wireframe)
      })

      meshesMap.set(region, regionMeshes)
      wireframesMap.set(region, regionWireframes)
    }

    // --- Build Anatomy Geometries ---

    // HEAD
    addBodyPart(
      'head',
      [
        new THREE.SphereGeometry(0.48, 24, 24), // Skull
        new THREE.CylinderGeometry(0.2, 0.24, 0.3, 16), // Neck
      ],
      [
        [0, 2.35, 0],
        [0, 1.9, 0],
      ]
    )

    // CHEST & GLOWING CARDIAC ORGAN
    addBodyPart(
      'chest',
      [
        new THREE.CylinderGeometry(0.65, 0.52, 0.9, 20), // Upper Torso
      ],
      [[0, 1.35, 0]]
    )

    // Glowing Heart Organ
    const heartGeo = new THREE.SphereGeometry(0.25, 16, 16)
    const heartMat = new THREE.MeshPhongMaterial({
      color: 0xff0055,
      emissive: 0xff0055,
      emissiveIntensity: 1.2,
      transparent: true,
      opacity: 0.9,
    })
    const heartMesh = new THREE.Mesh(heartGeo, heartMat)
    heartMesh.position.set(0.12, 1.45, 0.15)
    humanGroup.add(heartMesh)

    // ABDOMEN & SPINE
    addBodyPart(
      'abdomen',
      [
        new THREE.CylinderGeometry(0.52, 0.55, 0.7, 20), // Lower Torso / Pelvis
      ],
      [[0, 0.55, 0]]
    )

    // LEFT ARM
    addBodyPart(
      'left_arm',
      [
        new THREE.SphereGeometry(0.22, 16, 16), // Shoulder
        new THREE.CylinderGeometry(0.16, 0.14, 0.8, 16), // Bicep
        new THREE.CylinderGeometry(0.13, 0.1, 0.8, 16), // Forearm
        new THREE.SphereGeometry(0.12, 12, 12), // Hand
      ],
      [
        [-0.85, 1.65, 0],
        [-1.0, 1.15, 0],
        [-1.12, 0.38, 0],
        [-1.18, -0.1, 0],
      ],
      [
        [0, 0, 0],
        [0, 0, 0.2],
        [0, 0, 0.15],
        [0, 0, 0],
      ]
    )

    // RIGHT ARM
    addBodyPart(
      'right_arm',
      [
        new THREE.SphereGeometry(0.22, 16, 16), // Shoulder
        new THREE.CylinderGeometry(0.16, 0.14, 0.8, 16), // Bicep
        new THREE.CylinderGeometry(0.13, 0.1, 0.8, 16), // Forearm
        new THREE.SphereGeometry(0.12, 12, 12), // Hand
      ],
      [
        [0.85, 1.65, 0],
        [1.0, 1.15, 0],
        [1.12, 0.38, 0],
        [1.18, -0.1, 0],
      ],
      [
        [0, 0, 0],
        [0, 0, -0.2],
        [0, 0, -0.15],
        [0, 0, 0],
      ]
    )

    // LEFT LEG
    addBodyPart(
      'left_leg',
      [
        new THREE.CylinderGeometry(0.24, 0.18, 1.1, 16), // Thigh
        new THREE.SphereGeometry(0.17, 14, 14), // Knee
        new THREE.CylinderGeometry(0.17, 0.13, 1.1, 16), // Calf
        new THREE.BoxGeometry(0.2, 0.14, 0.45), // Foot
      ],
      [
        [-0.32, -0.35, 0],
        [-0.32, -0.95, 0],
        [-0.32, -1.55, 0],
        [-0.32, -2.15, 0.1],
      ]
    )

    // RIGHT LEG
    addBodyPart(
      'right_leg',
      [
        new THREE.CylinderGeometry(0.24, 0.18, 1.1, 16), // Thigh
        new THREE.SphereGeometry(0.17, 14, 14), // Knee
        new THREE.CylinderGeometry(0.17, 0.13, 1.1, 16), // Calf
        new THREE.BoxGeometry(0.2, 0.14, 0.45), // Foot
      ],
      [
        [0.32, -0.35, 0],
        [0.32, -0.95, 0],
        [0.32, -1.55, 0],
        [0.32, -2.15, 0.1],
      ]
    )

    bodyMeshesRef.current = meshesMap
    wireframeMeshesRef.current = wireframesMap

    // --- 6. IRON MAN SUIT DIAGNOSTIC HUD RINGS ---
    const hudRing1Group = new THREE.Group()
    const ringGeo1 = new THREE.RingGeometry(2.2, 2.24, 64)
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.35,
    })
    const ringMesh1 = new THREE.Mesh(ringGeo1, ringMat1)
    ringMesh1.rotation.x = Math.PI / 2
    hudRing1Group.add(ringMesh1)
    hudRing1Group.position.set(0, -2.2, 0)
    scene.add(hudRing1Group)
    hudRing1Ref.current = hudRing1Group

    const hudRing2Group = new THREE.Group()
    const ringGeo2 = new THREE.RingGeometry(1.8, 1.83, 48)
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0xff0055,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.25,
    })
    const ringMesh2 = new THREE.Mesh(ringGeo2, ringMat2)
    ringMesh2.rotation.x = Math.PI / 2.2
    hudRing2Group.add(ringMesh2)
    hudRing2Group.position.set(0, 1.35, 0)
    scene.add(hudRing2Group)
    hudRing2Ref.current = hudRing2Group

    // --- 7. SCANNERS & HUD LASER ---
    const scanGeo = new THREE.CylinderGeometry(2.4, 2.4, 0.03, 32, 1, true)
    const scanMat = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    })
    const scanMesh = new THREE.Mesh(scanGeo, scanMat)
    scanMesh.position.set(0, 0, 0)
    scene.add(scanMesh)
    scanLineRef.current = scanMesh

    // --- 8. Animation Loop ---
    let animationFrameId: number
    let clock = new THREE.Clock()

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate)
      const elapsedTime = clock.getElapsedTime()

      // Auto rotation
      if (humanGroupRef.current) {
        if (autoRotate && !isDragging.current) {
          humanGroupRef.current.rotation.y += 0.006
        } else {
          humanGroupRef.current.rotation.y += rotationVel.current.y
          rotationVel.current.y *= 0.95
        }
      }

      // HUD Ring spins
      if (hudRing1Ref.current) {
        hudRing1Ref.current.rotation.z = elapsedTime * 0.4
      }
      if (hudRing2Ref.current) {
        hudRing2Ref.current.rotation.z = -elapsedTime * 0.6
      }

      // Laser scan line movement up and down human frame
      if (scanLineRef.current) {
        scanLineRef.current.position.y = Math.sin(elapsedTime * 2) * 2.1
      }

      renderer.render(scene, camera)
    }
    animate()

    // --- Mouse Drag Controls ---
    const handleMouseDown = (e: MouseEvent) => {
      isDragging.current = true
      previousMousePosition.current = { x: e.clientX, y: e.clientY }
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current || !humanGroupRef.current) return
      const deltaX = e.clientX - previousMousePosition.current.x
      humanGroupRef.current.rotation.y += deltaX * 0.008
      rotationVel.current.y = deltaX * 0.004
      previousMousePosition.current = { x: e.clientX, y: e.clientY }
    }

    const handleMouseUp = () => {
      isDragging.current = false
    }

    const domElem = renderer.domElement
    domElem.addEventListener('mousedown', handleMouseDown)
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)

    // Handle Resize
    const handleResize = () => {
      if (!container || !rendererRef.current) return
      const w = container.clientWidth
      const h = container.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      rendererRef.current.setSize(w, h)
    }
    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(animationFrameId)
      domElem.removeEventListener('mousedown', handleMouseDown)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
      window.removeEventListener('resize', handleResize)
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
      renderer.dispose()
    }
  }, [])

  // Update Body Colors when bodyStates or activeRegion changes
  useEffect(() => {
    bodyMeshesRef.current.forEach((meshes, region) => {
      const status = currentStates[region]
      const colorInfo = STATUS_COLORS[status]
      const isSelected = region === activeRegion

      meshes.forEach((mesh) => {
        const mat = mesh.material as THREE.MeshPhongMaterial
        mat.color.setHex(colorInfo.hex)
        mat.emissive.setHex(colorInfo.hex)
        mat.emissiveIntensity = isSelected ? 0.8 : 0.35
        mat.opacity = isSelected ? 0.9 : 0.65
      })
    })

    wireframeMeshesRef.current.forEach((wires, region) => {
      const status = currentStates[region]
      const colorInfo = STATUS_COLORS[status]
      const isSelected = region === activeRegion

      wires.forEach((wire) => {
        const mat = wire.material as THREE.LineBasicMaterial
        mat.color.setHex(colorInfo.hex)
        mat.opacity = isSelected ? 0.9 : 0.4
      })
    })
  }, [bodyStates, activeRegion, currentStates])

  const [viewMode, setViewMode] = useState<'sketch' | '3d'>('sketch')

  const handleSelectRegion = (region: BodyRegion) => {
    setActiveRegion(region)
    if (onSelectRegion) {
      const status = currentStates[region]
      const meta = REGION_METADATA[region]
      onSelectRegion({
        region,
        name: meta.name,
        status,
        title: meta.defaultTitle,
        details:
          status === 'red'
            ? 'SEVERE INJURY: Acute structural contusion & high pain index detected.'
            : status === 'yellow'
            ? 'MODERATE WARNING: Elevated localized stress & tissue inflammation.'
            : status === 'blue'
            ? 'TELEMETRY ACTIVE: Continuous wearable sensor telemetry stream.'
            : 'NORMAL Baseline: Structural integrity nominal. Zero pain reported.',
        vitals:
          status === 'red'
            ? 'PERFUSION: IMPAIRED | PAIN: 8.5/10'
            : status === 'yellow'
            ? 'STRESS: ELEVATED | INFLAMED'
            : 'STATUS: OPTIMAL 100%',
      })
    }
  }

  const selectedStatus = currentStates[activeRegion]
  const selectedMeta = REGION_METADATA[activeRegion]
  const selectedColor = STATUS_COLORS[selectedStatus]

  return (
    <div className="relative w-full h-[520px] bg-slate-950/90 rounded-2xl border border-cyan-500/40 overflow-hidden shadow-[0_0_45px_rgba(0,229,255,0.18)] flex flex-col justify-between p-4">
      {/* Iron Man & Da Vinci Biomedical HUD Header */}
      <div className="w-full flex items-center justify-between z-20 bg-slate-900/80 backdrop-blur-md border border-cyan-500/30 px-4 py-2 rounded-xl">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
          <span className="font-mono text-xs font-bold tracking-widest text-cyan-400 uppercase">
            {viewMode === 'sketch' ? 'ANATOMICAL SKETCH BLUEPRINT v4.0' : '3D SUIT DIAGNOSTICS v4.0'}
          </span>
        </div>

        <div className="flex items-center gap-2 font-mono text-[10px]">
          <button
            onClick={() => setViewMode('sketch')}
            className={`px-2.5 py-1 rounded border font-bold transition-all ${
              viewMode === 'sketch'
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_10px_rgba(0,229,255,0.3)]'
                : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            🎨 Sketch Mode
          </button>
          <button
            onClick={() => setViewMode('3d')}
            className={`px-2.5 py-1 rounded border font-bold transition-all ${
              viewMode === '3d'
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_10px_rgba(0,229,255,0.3)]'
                : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            🧊 3D Mesh
          </button>
        </div>
      </div>

      {/* VIEW MODE 1: REALISTIC HUMAN ANATOMICAL DA VINCI SKETCH ARTWORK */}
      {viewMode === 'sketch' ? (
        <div className="absolute inset-0 w-full h-full flex items-center justify-center p-2 pt-14 pb-20">
          <div className="relative w-full h-full max-w-[420px] max-h-[460px] flex items-center justify-center rounded-xl overflow-hidden border border-cyan-500/20 shadow-[0_0_30px_rgba(0,229,255,0.15)] bg-slate-950">
            {/* Background Anatomical Sketch Image */}
            <img
              src="/human_sketch_avatar.png"
              alt="Human Anatomical Sketch Avatar"
              className="w-full h-full object-contain filter drop-shadow-[0_0_20px_rgba(0,229,255,0.3)] opacity-95 transition-opacity"
            />

            {/* Glowing Scanline Animation */}
            <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_15px_#00e5ff] animate-[bounce_3s_infinite_ease-in-out] pointer-events-none opacity-70" />

            {/* Interactive Target Reticles for Sketch Body Regions */}
            <div className="absolute inset-0 pointer-events-none">
              {/* Head Reticle */}
              <div
                onClick={() => handleSelectRegion('head')}
                className="absolute top-[14%] left-[48%] -translate-x-1/2 pointer-events-auto cursor-pointer group"
              >
                <div className="w-6 h-6 rounded-full border border-cyan-400 flex items-center justify-center animate-pulse bg-cyan-500/10 group-hover:scale-125 transition-all">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-300" />
                </div>
              </div>

              {/* Chest & Heart Pulsing Organ Reticle */}
              <div
                onClick={() => handleSelectRegion('chest')}
                className="absolute top-[28%] left-[53%] -translate-x-1/2 pointer-events-auto cursor-pointer group"
              >
                <div className="w-8 h-8 rounded-full border-2 border-rose-500 flex items-center justify-center animate-ping bg-rose-500/20 group-hover:scale-125 transition-all shadow-[0_0_20px_#ff0055]">
                  <span className="w-3 h-3 rounded-full bg-rose-500 shadow-[0_0_10px_#ff0055]" />
                </div>
              </div>

              {/* Left Arm Reticle */}
              <div
                onClick={() => handleSelectRegion('left_arm')}
                className="absolute top-[35%] left-[28%] pointer-events-auto cursor-pointer group"
              >
                <div className="w-6 h-6 rounded-full border border-amber-400 flex items-center justify-center bg-amber-500/10 group-hover:scale-125 transition-all shadow-[0_0_10px_#f59e0b]">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                </div>
              </div>

              {/* Right Leg Reticle */}
              <div
                onClick={() => handleSelectRegion('right_leg')}
                className="absolute top-[70%] left-[62%] pointer-events-auto cursor-pointer group"
              >
                <div className="w-6 h-6 rounded-full border border-amber-400 flex items-center justify-center bg-amber-500/10 group-hover:scale-125 transition-all shadow-[0_0_10px_#f59e0b]">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* VIEW MODE 2: 3D WEBGL MANNEQUIN CANVAS */
        <div ref={mountRef} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing" />
      )}

      {/* Futuristic Target Reticle Grid Lines Overlay */}
      <div className="absolute inset-0 pointer-events-none border border-cyan-500/10 m-3 rounded-xl flex flex-col justify-between p-3 z-10">
        <div className="flex justify-between font-mono text-[9px] text-cyan-500/40">
          <span>+ TARGET_LOCK: SKETCH_HUMAN_V4</span>
          <span>GRID: 12.97 / 77.59</span>
        </div>
        <div className="flex justify-between font-mono text-[9px] text-cyan-500/40">
          <span>ANATOMY: DA_VINCI_LEONARDO</span>
          <span>MODE: {viewMode.toUpperCase()}</span>
        </div>
      </div>

      {/* Region Status Quick Selector Buttons */}
      <div className="relative z-20 grid grid-cols-4 sm:grid-cols-7 gap-1.5 bg-slate-900/80 p-2 rounded-xl border border-cyan-500/20 backdrop-blur-md">
        {(Object.keys(REGION_METADATA) as BodyRegion[]).map((region) => {
          const st = currentStates[region]
          const col = STATUS_COLORS[st]
          const isSelected = region === activeRegion
          return (
            <button
              key={region}
              onClick={() => handleSelectRegion(region)}
              style={{
                borderColor: isSelected ? col.css : 'rgba(255, 255, 255, 0.1)',
                boxShadow: isSelected ? `0 0 10px ${col.glow}` : 'none',
              }}
              className={`px-1.5 py-1 rounded text-[10px] font-mono transition-all flex flex-col items-center justify-center border ${
                isSelected ? 'bg-slate-800 text-white font-bold' : 'bg-slate-900/60 text-slate-400 hover:bg-slate-800'
              }`}
            >
              <span className="w-2 h-2 rounded-full mb-0.5" style={{ backgroundColor: col.css }} />
              <span className="truncate w-full text-center uppercase">{region.replace('_', ' ')}</span>
            </button>
          );
        })}
      </div>

      {/* Selected Body Region Diagnostic HUD Card */}
      <div className="relative z-20 mt-2 bg-slate-900/85 backdrop-blur-md border border-cyan-500/30 rounded-xl p-3 text-xs font-mono">
        <div className="flex items-center justify-between mb-1">
          <span className="text-cyan-400 font-bold tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: selectedColor.css }} />
            {selectedMeta.name.toUpperCase()}
          </span>
          <span
            className="px-2 py-0.5 rounded text-[10px] font-bold border"
            style={{
              borderColor: selectedColor.css,
              color: selectedColor.css,
              backgroundColor: selectedColor.glow,
            }}
          >
            {selectedColor.label}
          </span>
        </div>
        <p className="text-slate-300 text-[11px] font-sans">{selectedMeta.defaultTitle}</p>
        <div className="mt-2 pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
          <span>ANATOMICAL SKETCH BLUEPRINT</span>
          <span className="text-cyan-400 font-bold">CLICK REGION FOR DETAILS</span>
        </div>
      </div>
    </div>
  )
}
