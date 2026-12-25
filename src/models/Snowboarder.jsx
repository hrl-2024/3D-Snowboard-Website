/*
Snowboarder, board, and pine models:
Carve / Pinefall Snow Riders (CC0 1.0)
https://www.getcarve.app/assets/collections/pinefall-snow-riders
*/

import { useEffect, useMemo, useRef } from 'react'
import { useAnimations, useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'

import snowboarderScene from '../assets/3d/snowboarder.glb'
import snowboardScene from '../assets/3d/snowboard.glb'

const DECK_CONTACT_Y = 0.065

const Snowboarder = ({ rideState }) => {
  const rideRef = useRef()
  const riderRef = useRef()
  const { scene: riderSource, animations } = useGLTF(snowboarderScene)
  const { scene: boardSource } = useGLTF(snowboardScene)

  const rider = useMemo(() => cloneSkinned(riderSource), [riderSource])
  const board = useMemo(() => boardSource.clone(true), [boardSource])
  const { actions } = useAnimations(animations, riderRef)

  useEffect(() => {
    rider.rotation.y = Math.PI / 2
    rider.position.set(0, DECK_CONTACT_Y, 0)
    rider.traverse((node) => {
      if (node.isMesh) node.frustumCulled = false
    })

    Object.values(actions).forEach((action) => {
      if (!action) return
      action.reset().play()
      action.setEffectiveWeight(0)
    })

    actions.SnowBalance?.setEffectiveWeight(1)
  }, [actions, rider])

  useFrame(() => {
    const ride = rideRef.current
    const state = rideState.current
    if (!ride || !state) return

    const hover = state.mode === 'lift' ? 0.12 : 0.03
    ride.position.set(
      state.x + state.nx * hover,
      state.y + state.ny * hover,
      state.z + state.nz * hover
    )
    ride.rotation.set(state.pitch, state.yaw, state.lean)

    const riding = state.mode === 'ride'
    const turnWeight = riding ? Math.min(0.8, Math.abs(state.lean) * 3.2) : 0
    actions.SnowBalance?.setEffectiveWeight(riding ? 1 - turnWeight : 0.35)
    actions.HeelCarve?.setEffectiveWeight(riding && state.lean < 0 ? turnWeight : 0)
    actions.ToeCarve?.setEffectiveWeight(riding && state.lean >= 0 ? turnWeight : 0)
    actions.BrakeCrouch?.setEffectiveWeight(riding ? 0 : 0.65)
  })

  return (
    <group ref={rideRef} scale={1.15}>
      <primitive object={board} />
      <primitive object={rider} ref={riderRef} />
    </group>
  )
}

useGLTF.preload(snowboarderScene)
useGLTF.preload(snowboardScene)

export default Snowboarder
