import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { hillHeight } from './hillTerrain'

const FollowCamera = ({ hillRef, rideState }) => {
  const { camera } = useThree()
  const desired = useRef(new THREE.Vector3())
  const look = useRef(new THREE.Vector3())
  const currentLook = useRef(new THREE.Vector3())
  const forward = useRef(new THREE.Vector3())
  const ready = useRef(false)

  useFrame((_, delta) => {
    const hill = hillRef.current
    const state = rideState.current
    if (!hill || !state) return

    forward.current.set(
      state.next.x - state.x,
      state.next.y - state.y,
      state.next.z - state.z
    )
    if (forward.current.lengthSq() < 0.000001) {
      forward.current.set(0, 0, 1)
    }
    forward.current.normalize()

    const back = state.mode === 'lift' ? 6.4 : 4.8
    const height = state.mode === 'lift' ? 3.1 : 2.2

    const camX = state.x - forward.current.x * back
    const camZ = state.z - forward.current.z * back
    desired.current.set(
      camX,
      Math.max(state.y + height, hillHeight(camX, camZ) + 1.8),
      camZ
    )
    look.current.set(state.x, state.y + 1.15, state.z)

    hill.localToWorld(desired.current)
    hill.localToWorld(look.current)

    const blend = ready.current ? 1 - Math.exp(-delta * 4.2) : 1
    camera.position.lerp(desired.current, blend)
    currentLook.current.lerp(look.current, blend)
    camera.up.set(0, 1, 0)
    camera.lookAt(currentLook.current)
    ready.current = true

    if (camera.fov !== 55) {
      camera.fov = 55
      camera.near = 0.1
      camera.updateProjectionMatrix()
    }
  })

  return null
}

export default FollowCamera
