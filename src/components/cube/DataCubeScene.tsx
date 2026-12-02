import { Edges, Environment, Lightformer, PerformanceMonitor, RoundedBox, Sparkles } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import type { MotionValue } from 'motion/react'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'

import { BARS } from '@/components/hero/chaos-data'

// Illustration only: monthly bars from the sample data, stacked into blocks.
const SEG_H = 0.2
const SEG_GAP = 0.045
const COLS = 4
const ROWS = 3
const PITCH = 0.78

interface Block {
  scatter: THREE.Vector3
  scatterRot: THREE.Euler
  target: THREE.Vector3
  top: boolean
  latest: boolean
  stagger: number
  messy: THREE.Color
}

function rand(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

// (MESSY is defined below; buildBlocks only runs inside a component, after module load)
function buildBlocks(): Block[] {
  const blocks: Block[] = []
  let n = 0
  BARS.forEach((v, i) => {
    const segs = Math.max(2, Math.round((v / 100) * 8))
    const col = i % COLS
    const row = Math.floor(i / COLS)
    const x = (col - (COLS - 1) / 2) * PITCH
    const z = (row - (ROWS - 1) / 2) * PITCH
    for (let s = 0; s < segs; s++) {
      const a = rand(++n)
      const b = rand(n + 0.37)
      const c = rand(n + 0.71)
      // a point on a loose shell around the cube
      const theta = a * Math.PI * 2
      const phi = Math.acos(2 * b - 1)
      const r = 3.8 + c * 2.4
      let sz = r * Math.sin(phi) * Math.sin(theta)
      if (sz > 1.6) sz = 1.6 - (sz - 1.6) // keep the mess from flying into the camera
      blocks.push({
        scatter: new THREE.Vector3(
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.cos(phi) * 0.7,
          sz,
        ),
        scatterRot: new THREE.Euler(a * 6, b * 6, c * 6),
        target: new THREE.Vector3(x, -1.05 + s * (SEG_H + SEG_GAP) + SEG_H / 2, z),
        top: s === segs - 1,
        latest: i === BARS.length - 1,
        stagger: (i / BARS.length) * 0.35 + (s / 8) * 0.15,
        messy: MESSY[n % MESSY.length],
      })
    }
  })
  return blocks
}

const MESSY = [new THREE.Color('#ffb454'), new THREE.Color('#7dd3fc'), new THREE.Color('#9aa3b2'), new THREE.Color('#ff8a5c')]
const LIME = new THREE.Color('#c6f432')
const LIME_DIM = new THREE.Color('#4b6410')
const smooth = (t: number) => t * t * (3 - 2 * t)
const tmpEuler = new THREE.Euler()
const camTarget = new THREE.Vector3()

function Blocks({ progress }: { progress: MotionValue<number> }) {
  const blocks = useMemo(() => buildBlocks(), [])
  const mesh = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const color = useMemo(() => new THREE.Color(), [])
  const qa = useMemo(() => new THREE.Quaternion(), [])
  const qb = useMemo(() => new THREE.Quaternion(), [])

  useFrame(({ clock }) => {
    const m = mesh.current
    if (!m) return
    const p = progress.get()
    const t = clock.elapsedTime
    blocks.forEach((b, i) => {
      // each block leaves a little later than the one before: a wave, not a jump
      const local = smooth(Math.min(1, Math.max(0, (p - b.stagger * 0.6) / 0.55)))
      const float = (1 - local) * 0.18
      dummy.position.lerpVectors(b.scatter, b.target, local)
      dummy.position.y += Math.sin(t * 0.9 + i) * float
      qa.setFromEuler(tmpEuler.set(b.scatterRot.x + t * 0.3, b.scatterRot.y + t * 0.2, b.scatterRot.z))
      qb.identity()
      dummy.quaternion.slerpQuaternions(qa, qb, local)
      const s = 0.62 + local * 0.38
      dummy.scale.set(0.56 * s, SEG_H * (1 + (1 - local) * 1.4), 0.56 * s)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
      const settled = b.latest || b.top ? LIME : LIME_DIM
      color.copy(b.messy).lerp(settled, local)
      m.setColorAt(i, color)
    })
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, blocks.length]} castShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.35} metalness={0.15} emissive="#c6f432" emissiveIntensity={0.12} toneMapped={false} />
    </instancedMesh>
  )
}

function Glass({ progress, cheap }: { progress: MotionValue<number>; cheap: boolean }) {
  const group = useRef<THREE.Group>(null)
  const edges = useRef<THREE.LineBasicMaterial>(null)
  const mat = useRef<THREE.MeshPhysicalMaterial>(null)
  useFrame(() => {
    const p = smooth(Math.min(1, Math.max(0, (progress.get() - 0.35) / 0.5)))
    if (group.current) group.current.scale.setScalar(0.82 + p * 0.18)
    if (edges.current) edges.current.opacity = 0.15 + p * 0.75
    if (mat.current) mat.current.opacity = 0.07 + p * (cheap ? 0.09 : 0.13)
  })
  return (
    <group ref={group}>
      <RoundedBox args={[3.7, 2.7, 2.95]} radius={0.16} smoothness={4}>
        {/* Plain transparent glass: transmission looked similar but rendered the scene twice per frame. */}
        <meshPhysicalMaterial
          ref={mat}
          color="#e9ffc2"
          transparent
          opacity={0.12}
          roughness={0.08}
          metalness={0.1}
          clearcoat={1}
          clearcoatRoughness={0.1}
          envMapIntensity={1.6}
          depthWrite={false}
        />
        <Edges threshold={20} scale={1.001}>
          <lineBasicMaterial ref={edges} color="#c6f432" transparent opacity={0.2} toneMapped={false} />
        </Edges>
      </RoundedBox>
    </group>
  )
}

function Rig({
  progress,
  children,
  x = 0,
  far = 0,
}: {
  progress: MotionValue<number>
  children: React.ReactNode
  x?: number
  far?: number
}) {
  const group = useRef<THREE.Group>(null)
  useFrame(({ pointer, clock, camera }, dt) => {
    const g = group.current
    if (!g) return
    const p = progress.get()
    // slow turntable plus a lean toward the mouse
    const targetY = clock.elapsedTime * 0.12 + pointer.x * 0.45 + p * 1.2
    const targetX = -pointer.y * 0.18 + 0.12
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetY, 3, dt)
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetX, 3, dt)
    // camera eases in as the data lands
    const dist = 12.6 + far - p * 2.2
    camera.position.lerp(camTarget.set(0, 2.2 + p * 0.8, dist), 0.06)
    camera.lookAt(0, -0.1, 0)
  })
  return (
    <group position-x={x}>
      <group ref={group}>{children}</group>
    </group>
  )
}

export default function DataCubeScene({
  progress,
  active,
  cheap,
}: {
  progress: MotionValue<number>
  active: boolean
  cheap: boolean
}) {
  const maxDpr = cheap ? 1 : 1.35
  const [dpr, setDpr] = useState(maxDpr)
  return (
    <Canvas
      frameloop={active ? 'always' : 'demand'}
      dpr={dpr}
      camera={{ position: [0, 2.2, 11.5], fov: 34 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      aria-hidden
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[5, 8, 4]} intensity={1.6} />
      <pointLight position={[-4, 2, -3]} intensity={18} color="#2dd4bf" distance={12} />
      <pointLight position={[0, -2, 3]} intensity={10} color="#c6f432" distance={8} />
      {/* studio lighting built from shapes: no HDR file to download */}
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(maxDpr)} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 5, -6]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#c6f432" position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} />
        <Lightformer form="ring" intensity={2} color="#2dd4bf" position={[6, 2, 3]} scale={3} />
      </Environment>
      <Rig progress={progress} x={cheap ? 0 : 0.8} far={cheap ? 1.8 : 0}>
        <Blocks progress={progress} />
        <Glass progress={progress} cheap={cheap} />
      </Rig>
      <Sparkles count={cheap ? 30 : 60} scale={[12, 7, 10]} size={2.2} speed={0.35} opacity={0.5} color="#c6f432" />
    </Canvas>
  )
}
