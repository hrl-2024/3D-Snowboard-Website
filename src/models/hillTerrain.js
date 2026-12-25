export const HILL_RADIUS = 14.2
export const PATH_START_Z = -2.4
export const PATH_END_Z = 11.6
export const DESCENT_END = 0.72

export const LIFT_BOTTOM = { x: -5.6, z: 10.4 }
export const LIFT_TOP = { x: -4.4, z: -2.8 }

export function hillHeight(x, z) {
  const r = Math.hypot(x, z)
  if (r >= HILL_RADIUS) return 0

  const edge = Math.pow(Math.max(0, 1 - r / HILL_RADIUS), 0.7)
  const peak = 9.6 * Math.exp(-((x * x) / 34 + ((z + 3.4) * (z + 3.4)) / 28))
  const ridge = 3.8 * Math.exp(-(((x - 5.6) * (x - 5.6)) / 15 + ((z + 0.2) * (z + 0.2)) / 24))
  const shoulder = 2.6 * Math.exp(-(((x + 6.2) * (x + 6.2)) / 16 + ((z + 1.4) * (z + 1.4)) / 20))
  const apron = 0.7 * Math.exp(-((x * x) / 95 + ((z - 7.2) * (z - 7.2)) / 24))

  return (peak + ridge + shoulder + apron) * edge
}

export function hillNormal(x, z) {
  const e = 0.08
  const dx = (hillHeight(x + e, z) - hillHeight(x - e, z)) / (2 * e)
  const dz = (hillHeight(x, z + e) - hillHeight(x, z - e)) / (2 * e)
  const nx = -dx
  const ny = 1
  const nz = -dz
  const len = Math.hypot(nx, ny, nz) || 1
  return [nx / len, ny / len, nz / len]
}

export function slopeAmount(x, z) {
  const [, ny] = hillNormal(x, z)
  return 1 - ny
}

function lerp(a, b, t) {
  return a + (b - a) * t
}

function wrap01(value) {
  return ((value % 1) + 1) % 1
}

export function ridePoint(progress) {
  const t = Math.min(1, Math.max(0, progress))
  let z = PATH_START_Z + (PATH_END_Z - PATH_START_Z) * t
  let x = 2.05 * Math.sin(t * Math.PI * 2.2)

  if (t > 0.84) {
    const u = (t - 0.84) / 0.16
    x = lerp(x, LIFT_BOTTOM.x, u)
    z = lerp(z, LIFT_BOTTOM.z, u)
  }

  return { x, y: hillHeight(x, z), z }
}

export function liftPoint(progress) {
  const t = Math.min(1, Math.max(0, progress))
  let x = lerp(LIFT_BOTTOM.x, LIFT_TOP.x, t)
  let z = lerp(LIFT_BOTTOM.z, LIFT_TOP.z, t)
  let y = hillHeight(x, z) + 2.05

  if (t > 0.86) {
    const u = (t - 0.86) / 0.14
    const start = ridePoint(0)
    x = lerp(x, start.x, u)
    z = lerp(z, start.z, u)
    y = lerp(y, start.y, u)
  }

  return { x, y, z }
}

function poseFromPoints(current, next, extras) {
  const [nx, ny, nz] = hillNormal(current.x, current.z)
  const dx = next.x - current.x
  const dy = next.y - current.y
  const dz = next.z - current.z
  const yaw = Math.atan2(dx, dz || 0.001)
  const pitch = extras.mode === 'lift' ? 0 : -Math.atan2(dy, Math.hypot(dx, dz) || 0.001)
  const lean = extras.mode === 'lift' ? 0 : Math.cos(extras.t * Math.PI * 2.2) * 0.18

  return { ...current, nx, ny, nz, yaw, pitch, lean, next, ...extras }
}

export function ridePose(progress) {
  const current = ridePoint(progress)
  const next = ridePoint(Math.min(1, progress + 0.02))
  return poseFromPoints(current, next, { mode: 'ride', t: progress })
}

export function liftPose(progress) {
  const current = liftPoint(progress)
  const next = liftPoint(Math.min(1, progress + 0.02))
  return poseFromPoints(current, next, { mode: 'lift', t: progress })
}

export function cyclePose(cycleProgress) {
  const cycle = wrap01(cycleProgress)
  if (cycle <= DESCENT_END) {
    return ridePose(cycle / DESCENT_END)
  }
  return liftPose((cycle - DESCENT_END) / (1 - DESCENT_END))
}

export function cycleStage(cycleProgress) {
  const cycle = wrap01(cycleProgress)
  if (cycle < 0.16) return 1
  if (cycle < 0.34) return 2
  if (cycle < 0.52) return 3
  if (cycle < DESCENT_END) return 4
  return 4
}
