import { createRenderPass } from './daylight.js'
import { placeFov } from './landmarks.js'

export function bindCampus({
  light: { renderer, scene, materials, light, region, surfacesReady },
  geometry: { model, finish },
  site: { campus, wind },
  context: { district },
  indirect: { bakeCourts },
  marks: { loadMarks },
  garden: { leafMap },
  grandStair: { escalator },
  walking: { ground, hit },
  viewerGeometry: { prepareViewer },
}) {
  return async function createScene(map, progress = () => {}) {
    await Promise.all([surfacesReady, loadMarks()])
    materials(leafMap())
    await progress('正在搭建教学楼和庭院')
    campus()
    await progress('正在生成周边街区')
    district()
    await progress('正在处理材质和植被')
    finish()
    bakeCourts(model)
    const animations = prepareViewer(model, renderer.getContext())
    let previous,
      animate = false
    await progress('正在计算光照和玻璃反射')
    light(0, 0)
    return {
      scene,
      nativeLighting: true,
      createRenderPass,
      placeFov,
      get animated() {
        return animate
      },
      far: 3200,
      height: (x, z) => ground(x, z, 0),
      walk(x, z, previous = 0) {
        if (x < -545 || x > 552 || z < -330 || z > 305) return null
        const h = ground(x, z, previous)
        return hit(x, z, h + 1.69) ? null : h
      },
      update(time, camera) {
        const idle = previous?.equals(camera.matrixWorld) ?? false
        const { cloth, treads } = animations(camera, false, false, idle)
        const { x, y, z } = camera.position
        const flags = cloth && x ** 2 + (y - 12) ** 2 + (z - 2) ** 2 < 4900
        if (flags) wind(time)
        if (treads) escalator(time)
        animate = flags || treads
        previous ??= camera.matrixWorld.clone()
        previous.copy(camera.matrixWorld)
        region(camera)
      },
    }
  }
}
