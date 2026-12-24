import { h } from './dom.js'
import { ELEMENTS } from '../data/elements.js'

const fmt = {
  seesaw: (v) => { const k = Math.round(8 ** Math.abs(v)); return Math.abs(v) < 0.05 ? 'Level: equal size' : `${v > 0 ? 'Right' : 'Left'} side ${k.toLocaleString('en')}× the volume, 1/${k.toLocaleString('en')} the density` }
}

function pairs (sign) {
  return [5, 6, 7, 8, 9].map((o) => h('optgroup', { label: `Octave ${o}` }, ELEMENTS.filter((e) => e.oct === o && /^[123]/.test(e.key) && e.key.endsWith(sign) && !e.lost).map((e) => h('option', { value: e.id }, `${e.name}, ${e.label}`))))
}

// Builders for each kind of control, shared by the exhibits and the plate viewer.
export function drawControls ({ list, id, state, inputs, send, stage, figure }) {
  return {
    range (c) {
      const out = h('output', { for: id(c.k) })
      const text = (v) => (c.names ? c.names[Math.round(v - c.min)] : c.format ? fmt[c.format](v) : `${Math.round(v)}${c.unit || ''}`)
      const input = h('input', { id: id(c.k), type: 'range', min: c.min, max: c.max, step: c.step || 1, value: c.value })
      const show = () => { const v = +input.value; out.textContent = text(v); input.setAttribute('aria-valuetext', text(v)); input.style.setProperty('--fill', `${(v - c.min) / (c.max - c.min) * 100}%`) }
      input.addEventListener('input', () => { show(); if (c.frees && inputs[c.frees]?.checked) { inputs[c.frees].checked = false; send(c.frees, false) } for (const o of list) if (o.k === 'auto' && inputs.auto?.checked) inputs.auto.checked = false
        if (c.clears) figure().querySelector(`[name="${id(c.clears)}"]`).checked = true
        send(c.k, +input.value) })
      input.showValue = show
      show(); inputs[c.k] = input
      return h('div.ctl.range', h('label', { for: id(c.k) }, c.label), out, input, c.ends ? h('div.ends', h('span', c.ends[0]), h('span', c.ends[1])) : null)
    },
    choice (c) {
      const set = h('fieldset.ctl.choice', h('legend', c.label), h('div.seg', c.options.map((o) => h('label', h('input', { type: 'radio', name: id(c.k), value: o.v, checked: o.v === c.value, id: `${id(c.k)}-${o.v}`, onchange: () => { if (c.fills) { const r = inputs[c.fills]; r.value = r.max; r.showValue() } send(c.k, o.v) } }), h('span', o.t)))))
      return set
    },
    toggle (c) {
      const input = h('input', { id: id(c.k), type: 'checkbox', role: 'switch', checked: c.value, onchange: () => send(c.k, input.checked) })
      inputs[c.k] = input
      return h('label.ctl.toggle', { for: id(c.k) }, input, h('span.knob'), c.label)
    },
    select (c) {
      const el = h('select', { id: id(c.k), onchange: () => send(c.k, el.value) }, pairs(c.source === 'plus' ? '+' : '-'))
      el.value = c.value
      return h('label.ctl.pick', { for: id(c.k) }, h('span', c.label), el)
    },
    button: (c) => h('button.ctl.act', { type: 'button', onclick: () => stage().set(c.k, true) }, c.label),
    strings: (c) => h('fieldset.ctl.strings', h('legend', c.label), h('div.keys', Array.from({ length: 9 }, (_, i) => h('button', { type: 'button', 'aria-label': `String ${i + 1}`, onclick: () => stage().set('pluck', i + 1) }, String(i + 1)))))
  }
}

export const viewTools = (stage, figure) => h('div.view-tools',
  h('button.square', { type: 'button', 'aria-label': 'Zoom in', title: 'Zoom in', onclick: () => stage().zoom(0.82) }, '+'),
  h('button.square', { type: 'button', 'aria-label': 'Zoom out', title: 'Zoom out', onclick: () => stage().zoom(1.2) }, '−'),
  h('button.square.wide', { type: 'button', title: 'Return to the starting view', onclick: () => stage().reset() }, 'Reset'),
  h('button.square.wide', { type: 'button', title: 'Fill the screen', onclick: () => (document.fullscreenElement ? document.exitFullscreen() : figure().requestFullscreen?.()) }, 'Full screen'))
