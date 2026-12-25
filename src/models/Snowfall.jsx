import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'

const COUNT = 520
const RANGE = 18

const Snowfall = () => {
  const points = useRef()
  const positions = useMemo(() => {
    const data = new Float32Array(COUNT * 3)
    for (let i = 0; i < COUNT; i += 1) {
      data[i * 3] = (Math.random() - 0.5) * RANGE * 2
      data[i * 3 + 1] = Math.random() * RANGE
      data[i * 3 + 2] = (Math.random() - 0.5) * RANGE * 2
    }
    return data
  }, [])

  useFrame(({ camera }, delta) => {
    const attr = points.current?.geometry?.attributes?.position
    if (!attr) return

    for (let i = 0; i < COUNT; i += 1) {
      const i3 = i * 3
      attr.array[i3] += Math.sin(i + attr.array[i3 + 1]) * 0.12 * delta
      attr.array[i3 + 1] -= (1.6 + (i % 5) * 0.18) * delta
      attr.array[i3 + 2] += Math.cos(i * 0.7) * 0.08 * delta

      if (attr.array[i3 + 1] < camera.position.y - 6) {
        attr.array[i3] = camera.position.x + (Math.random() - 0.5) * RANGE * 2
        attr.array[i3 + 1] = camera.position.y + 8
        attr.array[i3 + 2] = camera.position.z + (Math.random() - 0.5) * RANGE * 2
      }
    }

    attr.needsUpdate = true
  })

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={COUNT}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#ffffff"
        size={0.08}
        transparent
        opacity={0.9}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  )
}

export default Snowfall
