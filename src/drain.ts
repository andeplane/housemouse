import { tr } from './i18n.ts'
import * as T from 'three'
import type { Beat, Spawn } from './chapter.ts'
import type { Motor } from './movement.ts'
import type { Sound } from './sound.ts'

// Kitchen.Sink bench → Drain and Lower.Bath.WC → Lokk in the house model.
const drain = new T.Vector3(2.59, 0.741, -6.74)
const toilet: Spawn = [2.574, 0.464, -10.23, Math.PI, -0.3]
const segments = 120
const pipeRadius = 0.212
const { clamp, damp, lerp, smoothstep } = T.MathUtils

type Input = {
  active: boolean
  action: boolean
  right: number
  touch: boolean
  reduced: boolean
  jump: boolean
}

function pipeSurface() {
  return new T.ShaderMaterial({
    side: T.BackSide,
    uniforms: { time: { value: 0 } },
    vertexShader: `
      varying vec2 surface;
      void main() {
        surface = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec2 surface;
      uniform float time;
      void main() {
        float u = surface.x;
        float a = surface.y * 6.2831853;
        float current = sin(a * 3.0 + u * 39.0 - time * 4.0);
        float waves = pow(0.5 + 0.5 * sin(a * 7.0 - u * 188.0 + time * 11.0 + current), 11.0);
        float ribs = pow(0.5 + 0.5 * cos(u * 103.0), 64.0);
        float grit = fract(sin(dot(floor(surface * vec2(970.0, 177.0)), vec2(12.9898, 78.233))) * 43758.5453);
        float shine = pow(0.5 + 0.5 * cos(a + u * 4.0), 3.0);
        vec3 enamel = mix(vec3(0.017, 0.096, 0.17), vec3(0.065, 0.30, 0.39), shine);
        vec3 copper = mix(vec3(0.12, 0.052, 0.03), vec3(0.38, 0.17, 0.062), shine);
        vec3 color = mix(enamel, copper, smoothstep(-0.25, 0.23, sin(u * 13.0 - 0.7)));
        color += vec3(0.045, 0.35, 0.42) * waves * (0.45 + shine * 0.55);
        color += vec3(0.25, 0.16, 0.095) * ribs + grit * 0.025;
        color = mix(color, vec3(0.61, 0.83, 0.88) * (0.55 + shine * 0.45), smoothstep(0.87, 0.99, u));
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
}

function whirlpool() {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { time: { value: 0 }, strength: { value: 1 } },
    vertexShader: `
      varying vec2 surface;
      void main() {
        surface = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec2 surface;
      uniform float time;
      uniform float strength;
      void main() {
        float r = length(surface);
        float a = atan(surface.y, surface.x + 0.00001);
        float spiral = pow(0.5 + 0.5 * sin(a * 3.0 + r * 30.0 + time), 7.0);
        float edge = (1.0 - smoothstep(0.88, 1.0, r)) * smoothstep(0.17, 0.39, r);
        vec3 color = mix(vec3(0.08, 0.62, 0.78), vec3(0.79, 1.0, 0.93), spiral);
        gl_FragColor = vec4(color, (0.10 + spiral * 0.70) * edge * strength);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
}

export function createDrainRide(world: T.Scene, audio: Sound) {
  const swirl = new T.Mesh(new T.PlaneGeometry(0.195, 0.195), whirlpool())
  swirl.name = 'Kitchen drain whirlpool'
  swirl.rotation.x = -Math.PI / 2
  swirl.position.set(drain.x, drain.y + 0.001, drain.z)
  swirl.visible = false
  world.add(swirl)

  const white = new T.MeshBasicMaterial({ color: 0xc4fcff })
  const bubbles = new T.MeshBasicMaterial({
    color: 0x89dbe9,
    transparent: true,
    opacity: 0.63,
    depthWrite: false,
  })
  const spray = new T.Group()
  spray.name = 'Toilet splash'
  spray.position.set(toilet[0], toilet[1] + 0.003, toilet[2] - 0.033)
  const drops = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), bubbles, 21)
  drops.frustumCulled = false
  drops.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const ripple = new T.Mesh(new T.TorusGeometry(0.07, 0.0032, 6, 36), bubbles.clone())
  ripple.rotation.x = -Math.PI / 2
  spray.add(drops, ripple)
  spray.visible = false
  world.add(spray)

  // An isolated interior keeps the decorative path independent of the house's
  // walls and floor. Only the kitchen mouth and the toilet live in the house.
  const scene = new T.Scene()
  scene.background = new T.Color(0x418b9e)
  const route = new T.CatmullRomCurve3(
    [
      [0, 1.1, 0],
      [0, 0.53, 0.015],
      [0.15, -0.05, -0.08],
      [0.61, -0.27, -0.51],
      [0.85, -0.55, -1.14],
      [0.49, -0.73, -1.76],
      [-0.15, -0.78, -2.16],
      [-0.61, -0.6, -2.79],
      [-0.39, -0.37, -3.44],
      [0.17, -0.36, -3.95],
      [0.54, -0.16, -4.39],
      [0.56, 0.45, -4.63],
      [0.56, 1.05, -4.64],
    ].map(([x, y, z]) => new T.Vector3(x, y, z)),
  )
  const tube = new T.TubeGeometry(route, segments, pipeRadius, 24)
  const surface = pipeSurface()
  const interior = new T.Mesh(tube, surface)
  interior.name = 'Water slide through the house pipes'
  scene.add(interior)

  const direction = new T.Vector3(),
    up = new T.Vector3(),
    right = new T.Vector3()
  const center = new T.Vector3(),
    look = new T.Vector3()
  const front = new T.Vector3(0, 0, 1)
  const particle = new T.Object3D()
  function frame(u: number) {
    const index = u * segments
    const from = Math.floor(index)
    route.getPointAt(u, center)
    route.getTangentAt(u, direction).normalize()
    up.copy(tube.normals[from])
      .lerp(tube.normals[Math.min(segments, from + 1)], index - from)
      .normalize()
    right.crossVectors(direction, up).normalize()
  }

  const gasket = new T.TorusGeometry(pipeRadius - 0.009, 0.008, 7, 32)
  const brass = new T.MeshBasicMaterial({ color: 0xcf944a })
  const aqua = new T.MeshBasicMaterial({ color: 0x7eefff })
  const joint = new T.InstancedMesh(gasket, brass, 13)
  const neon = new T.InstancedMesh(gasket, aqua, 6)
  for (const [mesh, spacing] of [
    [joint, 0.069],
    [neon, 0.148],
  ] as const) {
    for (let i = 0; i < mesh.count; i++) {
      frame(0.045 + i * spacing)
      particle.position.copy(center)
      particle.quaternion.setFromUnitVectors(front, direction)
      particle.scale.setScalar(mesh === neon ? 0.977 : 1)
      particle.updateMatrix()
      mesh.setMatrixAt(i, particle.matrix)
    }
    scene.add(mesh)
  }
  frame(0.988)
  const outlet = new T.Mesh(new T.CircleGeometry(pipeRadius, 32), white)
  outlet.position.copy(center)
  outlet.quaternion.setFromUnitVectors(front, direction.negate())
  scene.add(outlet)

  const water = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), bubbles, 42)
  water.frustumCulled = false
  water.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(water)

  const hoop = new T.TorusGeometry(0.024, 0.0032, 8, 24)
  const pearl = new T.SphereGeometry(0.013, 16, 10)
  const amber = new T.MeshBasicMaterial({ color: 0xffd366 })
  const collectible = [
    [0.21, 0],
    [0.34, -0.095],
    [0.49, 0.099],
    [0.64, -0.092],
    [0.79, 0.087],
  ].map(([u, lane]) => {
    const mesh = new T.Group()
    frame(u)
    mesh.position.copy(center).addScaledVector(right, lane)
    mesh.quaternion.setFromUnitVectors(front, direction)
    mesh.add(new T.Mesh(hoop, amber), new T.Mesh(pearl, white))
    scene.add(mesh)
    return { u, lane, mesh }
  })

  const entryPosition = new T.Vector3(),
    entryFacing = new T.Quaternion()
  const divePosition = new T.Vector3(drain.x, drain.y + 0.008, drain.z)
  const diveFacing = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0, 'YXZ'))
  const exitFacing = new T.Euler(toilet[4], toilet[3], 0, 'YXZ')
  const endEye = new T.Vector3()
  let wasGrounded = true
  let ride:
    | {
        age: number
        reduced: boolean
        lateral: number
        score: number
        u: number
        captureEntry: boolean
      }
    | undefined

  function reset() {
    ride = undefined
    wasGrounded = true
    swirl.visible = spray.visible = false
  }

  function rideTimes(reduced: boolean) {
    return reduced ? ([0.36, 5.7, 0.58] as const) : ([0.57, 5.7, 0.79] as const)
  }

  function animatePipe(time: number, progress: number, reduced: boolean) {
    surface.uniforms.time.value = reduced ? 0 : time
    for (let i = 0; i < water.count; i++) {
      const u = (i / water.count + (reduced ? 0 : time * 0.025)) % 1
      const angle = i * 2.39996 + (reduced ? 0 : time * 0.7)
      const distance = 0.106 + (0.067 * ((i * 17) % 11)) / 10
      frame(u)
      particle.position.copy(center).addScaledVector(right, Math.cos(angle) * distance)
      particle.position.addScaledVector(up, Math.sin(angle) * distance)
      particle.quaternion.setFromUnitVectors(front, direction)
      const size = 0.003 + (0.006 * ((i * 7) % 11)) / 10
      particle.scale.set(size, size, size * 1.8)
      particle.updateMatrix()
      water.setMatrixAt(i, particle.matrix)
    }
    water.instanceMatrix.needsUpdate = true
    for (const item of collectible) {
      const shimmer = reduced ? 0 : Math.sin(time * 6 - item.u * 20) * 0.14
      item.mesh.scale.setScalar(1 + shimmer + 0.12 * smoothstep(progress, item.u - 0.12, item.u))
    }
  }

  function splash(u: number, reduced: boolean) {
    spray.visible = true
    for (let i = 0; i < drops.count; i++) {
      const angle = i * 2.39996
      const spread = u * (0.033 + (0.102 * ((i * 7) % 13)) / 12)
      const arc = 4 * u * (1 - u) * (0.035 + (0.075 * ((i * 5) % 17)) / 16)
      const size = (0.004 + (i % 5) * 0.0017) * (1 - u)
      particle.position.set(Math.cos(angle) * spread, arc * (reduced ? 0.45 : 1), Math.sin(angle) * spread)
      particle.quaternion.identity()
      particle.scale.set(size, size * 1.4, size)
      particle.updateMatrix()
      drops.setMatrixAt(i, particle.matrix)
    }
    drops.instanceMatrix.needsUpdate = true
    ripple.scale.setScalar(0.3 + 1.65 * u)
    ripple.material.opacity = 0.72 * (1 - u)
  }

  function update(dt: number, time: number, player: Motor, input: Input): Beat {
    if (!input.active) {
      reset()
      return { hint: '' }
    }
    swirl.visible = true
    swirl.material.uniforms.time.value = input.reduced ? 0.47 : time * 5.2
    if (!ride) {
      const distance = Math.hypot(player.x - drain.x, player.z - drain.z)
      const inBasin = player.y >= drain.y - 0.018 && player.y < drain.y + 0.1
      const landed = player.grounded && !wasGrounded
      wasGrounded = player.grounded
      swirl.material.uniforms.strength.value = lerp(1, 0.63, smoothstep(distance, 0.07, 0.5))
      const ready = inBasin && distance <= 0.12
      const hitDrain = distance < 0.051 && (landed || input.jump)
      if (!ready || !(input.action || hitDrain)) {
        const near = distance < 0.43 && player.y >= drain.y - 0.018 && player.y < drain.y + 0.39
        return {
          hint: near ? tr('Det bobler i sluket! Hopp nedi og se hvor røret går.', 'The drain is bubbling! Jump in and see where the pipe leads.') : '',
          prompt: ready ? tr('Hopp i sluket', 'Jump into the drain') : undefined,
        }
      }
      ride = {
        age: 0,
        lateral: 0,
        score: 0,
        u: 0,
        reduced: input.reduced,
        captureEntry: true,
      }
      endEye.set(toilet[0], toilet[1] + player.eyeHeight, toilet[2])
      for (const item of collectible) item.mesh.visible = true
      audio.play('drainDive')
    }

    const [dive, slide, pop] = rideTimes(ride.reduced)
    const before = ride.age
    ride.age += dt
    if (ride.age < dive) {
      swirl.material.uniforms.strength.value = lerp(1, 1.9, ride.age / dive)
      return {
        hint: tr('Nedi røret!', 'Down the pipe!'),
        lock: true,
        hideHands: true,
        usedAction: true,
      }
    }
    if (ride.age < dive + slide) {
      const p = (ride.age - dive) / slide
      const u = lerp(0.014, 0.97, p)
      ride.lateral = damp(ride.lateral, input.right * 0.108 * (1 - smoothstep(u, 0.85, 0.97)), 7, dt)
      for (const item of collectible) {
        if (ride.u < item.u && u >= item.u && Math.abs(ride.lateral - item.lane) < 0.047) {
          item.mesh.visible = false
          ride.score++
          audio.play('collect')
        }
      }
      ride.u = u
      animatePipe(time, u, ride.reduced)
      const steering = input.touch ? tr('Styr med spaken', 'Steer with the stick') : tr('Styr med A og D', 'Steer with A and D')
      return {
        hint: tr(`${steering} · Bobler ${ride.score}/${collectible.length}`, `${steering} · Bubbles ${ride.score}/${collectible.length}`),
        lock: true,
        hideHands: true,
      }
    }
    if (before < dive + slide) audio.play('splash')
    if (ride.age < dive + slide + pop) {
      splash((ride.age - dive - slide) / pop, ride.reduced)
      return { hint: tr('Plask! Ut av doen!', 'Splash! Out of the toilet!'), lock: true, hideHands: true }
    }
    const { score } = ride
    reset()
    if (score === collectible.length) audio.play('win')
    const bonus = score ? tr(` Du fanget ${score === 1 ? 'én boble' : `${score} bobler`}.`, ` You caught ${score === 1 ? 'one bubble' : `${score} bubbles`}.`) : ''
    return {
      hint: '',
      warp: toilet,
      message: tr(`Plask! Du kom ut av doen!${bonus}`, `Splash! You came out of the toilet!${bonus}`),
    }
  }

  function view(camera: T.PerspectiveCamera): 'house' | 'pipe' | undefined {
    if (!ride) return
    const [dive, slide, pop] = rideTimes(ride.reduced)
    if (ride.age < dive) {
      if (ride.captureEntry) {
        entryPosition.copy(camera.position)
        entryFacing.copy(camera.quaternion)
        ride.captureEntry = false
      }
      const p = smoothstep(ride.age, 0, dive)
      camera.position.copy(entryPosition).lerp(divePosition, p)
      camera.quaternion.copy(entryFacing).slerp(diveFacing, p)
      return 'house'
    }
    if (ride.age < dive + slide) {
      const u = ride.u
      frame(u)
      camera.up.copy(up)
      camera.position.copy(center).addScaledVector(right, ride.lateral)
      route.getPointAt(Math.min(u + 0.032, 1), look)
      look.addScaledVector(right, ride.lateral * 0.72)
      camera.lookAt(look)
      camera.up.set(0, 1, 0)
      if (!ride.reduced) camera.rotateZ(-ride.lateral * 1.15)
      return 'pipe'
    }
    const p = clamp((ride.age - dive - slide) / pop, 0, 1)
    const rise = Math.sin(p * Math.PI) * (ride.reduced ? 0.055 : 0.156)
    camera.position.copy(endEye)
    camera.position.y += lerp(-0.051, 0, smoothstep(p, 0, 0.48)) + rise
    camera.position.z -= 0.041 * (1 - smoothstep(p, 0, 0.8))
    camera.rotation.copy(exitFacing)
    camera.rotateX(-0.56 * (1 - p))
    return 'house'
  }

  return { scene, update, view, reset }
}
