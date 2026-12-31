/* The spring the drag animation runs on. One integrator, used by every house. */

export const SPRING = { stiffness: 210, damping: 22 }

export function createBody(overrides = {}) {
  return {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    tx: 0,
    ty: 0,
    s: 1,
    vs: 0,
    ts: 1,
    tilt: 0,
    vtilt: 0,
    ttilt: 0,
    op: 1,
    mode: null,
    ...SPRING,
    ...overrides,
  }
}

/** One frame of a damped spring toward the body's targets. */
export function stepSpring(body, dt, { stiffness = body.stiffness, damping = body.damping } = {}) {
  const decay = Math.exp(-damping * dt)
  const vx = (body.vx + (body.tx - body.x) * stiffness * dt) * decay
  const vy = (body.vy + (body.ty - body.y) * stiffness * dt) * decay
  const vs = (body.vs + (body.ts - body.s) * stiffness * 1.4 * dt) * decay
  const vtilt = (body.vtilt + (body.ttilt - body.tilt) * 240 * dt) * Math.exp(-18 * dt)
  return {
    ...body,
    vx,
    vy,
    vs,
    vtilt,
    x: body.x + vx * dt,
    y: body.y + vy * dt,
    s: body.s + vs * dt,
    tilt: body.tilt + vtilt * dt,
  }
}

export function hasArrived(body) {
  const far = Math.hypot(body.tx - body.x, body.ty - body.y)
  return far < 1.2 && Math.abs(body.vx) < 40 && Math.abs(body.vy) < 40
}
