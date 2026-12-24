// A small plucked tone on the Web Audio API. Nothing plays until the reader asks.
let ctx = null
export function play (hz, when = 0, length = 1.4, gain = 0.16) {
  ctx ||= new (window.AudioContext || window.webkitAudioContext)()
  if (ctx.state === 'suspended') ctx.resume()
  const t = ctx.currentTime + when + 0.02
  const out = ctx.createGain()
  out.gain.setValueAtTime(0.0001, t)
  out.gain.exponentialRampToValueAtTime(gain, t + 0.012)
  out.gain.exponentialRampToValueAtTime(0.0001, t + length)
  out.connect(ctx.destination)
  for (const [k, g] of [[1, 1], [2, 0.35], [3, 0.14]]) {
    const o = ctx.createOscillator(); const a = ctx.createGain()
    o.type = k === 1 ? 'triangle' : 'sine'; o.frequency.value = hz * k; a.gain.value = g
    o.connect(a).connect(out); o.start(t); o.stop(t + length + 0.05)
  }
}
