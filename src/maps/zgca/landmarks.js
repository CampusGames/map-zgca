// Vertical fields of view for the matching realtime cameras in the original
// zgca-campus-3d viewer. The walking controller still resolves the floor.
const angles = new Map(
  Object.entries({
    gate: 68,
    plaza: 62,
    painted: 64,
    bridge: 44,
    atrium: 57,
    d3: 61,
    dwalk: 52,
    joy: 70,
    tea: 58,
    tearoom: 69,
    lift: 94,
    grand: 67,
    hall5301: 49,
    assembly: 49,
    d3hall: 40,
    d5hall: 77,
    d5stage: 53,
    d5court: 65,
    pool: 60,
    joyupper: 58,
    studio: 65,
    d5water: 36,
  }),
)

export function placeFov(place, aspect) {
  const fov = angles.get(place.id)
  if (fov !== undefined) {
    const portrait = fov + Math.max(0, Math.min(0.6, 1 - aspect)) * 47
    const width = { tea: 0.762, grand: 0.62, d3hall: 0.355 }[place.id]
    return Math.min(
      121,
      width && aspect < 1
        ? Math.max(portrait, (2 * Math.atan(width / aspect) * 180) / Math.PI)
        : portrait,
    )
  }
}
