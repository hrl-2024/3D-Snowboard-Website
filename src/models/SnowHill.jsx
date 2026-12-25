import { useMemo, useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

import pineScene from '../assets/3d/snow-pine.glb'
import Snowboarder from './Snowboarder'
import FollowCamera from './FollowCamera'
import SkiLift from './SkiLift'
import { HILL_RADIUS, cyclePose, hillHeight, slopeAmount } from './hillTerrain'

const PINE_SPOTS = [
  [-8.4, 3.6, 1.15, 0.4],
  [-6.8, 6.8, 0.92, 1.1],
  [8.1, 3.2, 1.22, 2.2],
  [7.2, 6.5, 0.86, 0.7],
  [-9.2, -1.4, 1.05, 1.8],
  [9.4, -0.8, 0.98, 2.6],
  [-4.6, -8.6, 1.28, 0.2],
  [3.8, -9.1, 1.1, 1.4],
  [0.4, 9.6, 0.78, 2.9],
  [-2.8, 8.8, 0.9, 0.9],
  [-4.1, 0.6, 1.05, 0.5],
  [4.3, 1.4, 0.95, 1.7],
  [-4.4, 4.8, 1.12, 2.4],
  [4.6, 5.4, 1.0, 0.8],
  [-3.9, 8.2, 0.88, 1.9],
  [4.1, 8.8, 1.08, 2.7],
  [1.8, -6.4, 1.2, 0.3],
  [-1.6, -7.8, 1.05, 1.5],
]

function createHillGeometry() {
  const rings = 36
  const segments = 64
  const positions = []
  const colors = []
  const indices = []
  const snow = new THREE.Color('#f7fbfe')
  const packed = new THREE.Color('#d5e4ef')
  const rock = new THREE.Color('#8ea0ae')

  const pushVertex = (x, z) => {
    const y = hillHeight(x, z)
    positions.push(x, y, z)
    const slope = slopeAmount(x, z)
    const color = snow.clone().lerp(packed, Math.min(1, y / 9))
    if (slope > 0.26) color.lerp(rock, Math.min(1, (slope - 0.26) / 0.34))
    colors.push(color.r, color.g, color.b)
  }

  pushVertex(0, 0)

  for (let ring = 1; ring <= rings; ring += 1) {
    const radius = (ring / rings) * HILL_RADIUS
    for (let segment = 0; segment < segments; segment += 1) {
      const theta = (segment / segments) * Math.PI * 2
      pushVertex(Math.cos(theta) * radius, Math.sin(theta) * radius)
    }
  }

  for (let segment = 0; segment < segments; segment += 1) {
    const current = 1 + segment
    const next = 1 + ((segment + 1) % segments)
    indices.push(0, next, current)
  }

  for (let ring = 1; ring < rings; ring += 1) {
    const ringStart = 1 + (ring - 1) * segments
    const nextRingStart = 1 + ring * segments
    for (let segment = 0; segment < segments; segment += 1) {
      const a = ringStart + segment
      const b = ringStart + ((segment + 1) % segments)
      const c = nextRingStart + segment
      const d = nextRingStart + ((segment + 1) % segments)
      indices.push(a, b, c)
      indices.push(b, d, c)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

const SnowHill = ({ scrollProgress, ...props }) => {
  const hillRef = useRef()
  const rideState = useRef(cyclePose(0))
  const smoothProgress = useRef(0)
  const { scene: pineSource } = useGLTF(pineScene)

  const hillGeometry = useMemo(() => createHillGeometry(), [])
  const pines = useMemo(
    () => PINE_SPOTS.map(([x, z, scale, rotation]) => ({
      x,
      z,
      y: hillHeight(x, z),
      scale,
      rotation,
      object: pineSource.clone(true),
    })),
    [pineSource]
  )

  useFrame((_, delta) => {
    const target = scrollProgress.current
    smoothProgress.current += (target - smoothProgress.current) * (1 - Math.exp(-delta * 6))
    rideState.current = cyclePose(smoothProgress.current)
  })

  return (
    <>
      <group ref={hillRef} {...props}>
        <mesh geometry={hillGeometry} receiveShadow>
          <meshStandardMaterial vertexColors flatShading roughness={0.92} metalness={0.02} />
        </mesh>

        <mesh position={[0, -1.15, 0]}>
          <cylinderGeometry args={[HILL_RADIUS * 0.99, HILL_RADIUS * 1.05, 2.2, 48]} />
          <meshStandardMaterial color="#c5d5e2" flatShading roughness={1} />
        </mesh>

        <mesh position={[0, -2.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[HILL_RADIUS * 1.05, 48]} />
          <meshStandardMaterial color="#b7c9d6" roughness={1} />
        </mesh>

        {pines.map((pine, index) => (
          <primitive
            key={`pine-${index}`}
            object={pine.object}
            position={[pine.x, pine.y, pine.z]}
            rotation={[0, pine.rotation, 0]}
            scale={pine.scale}
          />
        ))}

        <SkiLift rideState={rideState} />
        <Snowboarder rideState={rideState} />
      </group>

      <FollowCamera hillRef={hillRef} rideState={rideState} />
    </>
  )
}

useGLTF.preload(pineScene)

export default SnowHill
