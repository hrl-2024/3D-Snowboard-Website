import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { LIFT_BOTTOM, LIFT_TOP, hillHeight, liftPoint } from './hillTerrain'

const POLE_COUNT = 6

const SkiLift = ({ rideState }) => {
  const chairRef = useRef()

  const poles = useMemo(() => {
    return Array.from({ length: POLE_COUNT }, (_, index) => {
      const t = index / (POLE_COUNT - 1)
      const point = liftPoint(t * 0.86)
      return {
        x: point.x,
        z: point.z,
        ground: hillHeight(point.x, point.z),
        cableY: point.y + 0.85,
      }
    })
  }, [])

  const cable = useMemo(() => {
    const points = []
    for (let i = 0; i <= 24; i += 1) {
      const point = liftPoint((i / 24) * 0.86)
      points.push(new THREE.Vector3(point.x, point.y + 0.85, point.z))
    }
    return new THREE.CatmullRomCurve3(points)
  }, [])

  useFrame(() => {
    const chair = chairRef.current
    const state = rideState.current
    if (!chair || !state) return

    const visible = state.mode === 'lift' && state.t <= 0.86
    chair.visible = visible
    if (!visible) return

    chair.position.set(state.x, state.y, state.z)
    chair.rotation.set(0, state.yaw, 0)
  })

  return (
    <group>
      {poles.map((pole, index) => (
        <group key={`pole-${index}`} position={[pole.x, pole.ground, pole.z]}>
          <mesh position={[0, (pole.cableY - pole.ground) / 2, 0]}>
            <cylinderGeometry args={[0.08, 0.1, pole.cableY - pole.ground, 8]} />
            <meshStandardMaterial color="#6d7c88" roughness={0.7} />
          </mesh>
          <mesh position={[0, pole.cableY - pole.ground, 0]}>
            <boxGeometry args={[1.1, 0.08, 0.08]} />
            <meshStandardMaterial color="#4f6270" roughness={0.6} />
          </mesh>
        </group>
      ))}

      <mesh>
        <tubeGeometry args={[cable, 48, 0.035, 6, false]} />
        <meshStandardMaterial color="#3f5160" roughness={0.45} metalness={0.35} />
      </mesh>

      <group ref={chairRef} visible={false}>
        <mesh position={[0, 1.15, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 2.2, 6]} />
          <meshStandardMaterial color="#3f5160" />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <boxGeometry args={[0.95, 0.08, 0.7]} />
          <meshStandardMaterial color="#d9843b" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.42, 0.3]}>
          <boxGeometry args={[0.95, 0.06, 0.06]} />
          <meshStandardMaterial color="#c56f2d" roughness={0.6} />
        </mesh>
      </group>

      <mesh position={[LIFT_BOTTOM.x, hillHeight(LIFT_BOTTOM.x, LIFT_BOTTOM.z) + 0.08, LIFT_BOTTOM.z]}>
        <cylinderGeometry args={[1.3, 1.3, 0.16, 16]} />
        <meshStandardMaterial color="#d7e4ee" roughness={0.9} />
      </mesh>
      <mesh position={[LIFT_TOP.x, hillHeight(LIFT_TOP.x, LIFT_TOP.z) + 0.08, LIFT_TOP.z]}>
        <cylinderGeometry args={[1.3, 1.3, 0.16, 16]} />
        <meshStandardMaterial color="#d7e4ee" roughness={0.9} />
      </mesh>
    </group>
  )
}

export default SkiLift
